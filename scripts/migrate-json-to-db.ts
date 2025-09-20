#!/usr/bin/env tsx

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { prisma } from '../src/lib/database';
import { ProductService } from '../src/lib/services/product-service';
import { InventoryService } from '../src/lib/services/inventory-service';

interface JsonProduct {
  id: string;
  name: string;
  price: number;
  description?: string;
  category: string;
  sizes: string[];
  colors: string[];
  images: string[];
  stock: Record<string, number>;
  ageRange?: string;
  material?: string;
  careInstructions?: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

interface JsonData {
  products: JsonProduct[];
  categories: string[];
  lastUpdated: string;
}

interface MigrationResult {
  success: boolean;
  migratedProducts: number;
  migratedInventoryItems: number;
  errors: string[];
  skippedProducts: string[];
}

class DataMigrator {
  private jsonFilePath: string;
  private backupFilePath: string;

  constructor() {
    this.jsonFilePath = join(process.cwd(), 'data', 'inventory.json');
    this.backupFilePath = join(process.cwd(), 'data', `inventory-backup-${Date.now()}.json`);
  }

  /**
   * Validate JSON data structure
   */
  private validateJsonData(data: any): data is JsonData {
    if (!data || typeof data !== 'object') {
      return false;
    }

    if (!Array.isArray(data.products)) {
      return false;
    }

    for (const product of data.products) {
      if (!product.id || !product.name || typeof product.price !== 'number') {
        return false;
      }
    }

    return true;
  }

  /**
   * Create backup of existing JSON file
   */
  private createBackup(): void {
    if (existsSync(this.jsonFilePath)) {
      const jsonContent = readFileSync(this.jsonFilePath, 'utf-8');
      writeFileSync(this.backupFilePath, jsonContent);
      console.log(`✅ Backup created: ${this.backupFilePath}`);
    }
  }

  /**
   * Load and validate JSON data
   */
  private loadJsonData(): JsonData {
    if (!existsSync(this.jsonFilePath)) {
      throw new Error(`JSON file not found: ${this.jsonFilePath}`);
    }

    const jsonContent = readFileSync(this.jsonFilePath, 'utf-8');
    const data = JSON.parse(jsonContent);

    if (!this.validateJsonData(data)) {
      throw new Error('Invalid JSON data structure');
    }

    return data;
  }

  /**
   * Check if product already exists in database by name
   */
  private async productExists(productName: string): Promise<boolean> {
    const existingProduct = await prisma.product.findFirst({
      where: {
        name: { equals: productName, mode: 'insensitive' }
      }
    });
    return !!existingProduct;
  }

  /**
   * Migrate a single product
   */
  private async migrateProduct(jsonProduct: JsonProduct): Promise<{ success: boolean; productId?: string; error?: string }> {
    try {
      // Check if product already exists (by name since JSON IDs are not UUIDs)
      if (await this.productExists(jsonProduct.name)) {
        return { success: false, error: `Product already exists: ${jsonProduct.name}` };
      }

      // Create product
      const product = await ProductService.create({
        name: jsonProduct.name,
        description: jsonProduct.description || '',
        price: jsonProduct.price,
        category: jsonProduct.category,
        images: jsonProduct.images || [],
        sizes: jsonProduct.sizes || [],
        colors: jsonProduct.colors || [],
        featured: jsonProduct.featured || false,
        active: true,
      });

      console.log(`✅ Migrated product: ${jsonProduct.name} (${product.id})`);
      return { success: true, productId: product.id };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`❌ Failed to migrate product ${jsonProduct.name}: ${errorMessage}`);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Migrate inventory for a product
   */
  private async migrateInventory(productId: string, stock: Record<string, number>): Promise<{ success: boolean; itemCount: number; errors: string[] }> {
    const errors: string[] = [];
    let itemCount = 0;

    for (const [size, quantity] of Object.entries(stock)) {
      try {
        await InventoryService.upsert({
          productId,
          size,
          quantity: Math.max(0, quantity), // Ensure non-negative quantity
        });
        itemCount++;
        console.log(`  ✅ Migrated inventory: Size ${size}, Quantity ${quantity}`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        errors.push(`Failed to migrate inventory for size ${size}: ${errorMessage}`);
        console.error(`  ❌ Failed to migrate inventory for size ${size}: ${errorMessage}`);
      }
    }

    return { success: errors.length === 0, itemCount, errors };
  }

  /**
   * Perform the migration
   */
  async migrate(options: { dryRun?: boolean; skipBackup?: boolean } = {}): Promise<MigrationResult> {
    const { dryRun = false, skipBackup = false } = options;
    
    console.log('🚀 Starting JSON to Database migration...');
    console.log(`Mode: ${dryRun ? 'DRY RUN' : 'LIVE MIGRATION'}`);

    const result: MigrationResult = {
      success: false,
      migratedProducts: 0,
      migratedInventoryItems: 0,
      errors: [],
      skippedProducts: [],
    };

    try {
      // Create backup
      if (!dryRun && !skipBackup) {
        this.createBackup();
      }

      // Load JSON data
      console.log('📖 Loading JSON data...');
      const jsonData = this.loadJsonData();
      console.log(`Found ${jsonData.products.length} products to migrate`);

      // Check database connection
      console.log('🔌 Checking database connection...');
      await prisma.$queryRaw`SELECT 1`;
      console.log('✅ Database connection successful');

      // Migrate products
      console.log('📦 Migrating products...');
      for (const jsonProduct of jsonData.products) {
        console.log(`\nProcessing: ${jsonProduct.name}`);

        if (dryRun) {
          console.log(`  [DRY RUN] Would migrate product: ${jsonProduct.name}`);
          result.migratedProducts++;
          continue;
        }

        const productResult = await this.migrateProduct(jsonProduct);
        
        if (productResult.success && productResult.productId) {
          result.migratedProducts++;

          // Migrate inventory
          if (jsonProduct.stock && Object.keys(jsonProduct.stock).length > 0) {
            console.log(`  📊 Migrating inventory for ${jsonProduct.name}...`);
            const inventoryResult = await this.migrateInventory(productResult.productId, jsonProduct.stock);
            result.migratedInventoryItems += inventoryResult.itemCount;
            
            if (!inventoryResult.success) {
              result.errors.push(...inventoryResult.errors);
            }
          }
        } else {
          result.skippedProducts.push(jsonProduct.id);
          if (productResult.error) {
            result.errors.push(productResult.error);
          }
        }
      }

      result.success = result.errors.length === 0;

      // Summary
      console.log('\n📊 Migration Summary:');
      console.log(`✅ Products migrated: ${result.migratedProducts}`);
      console.log(`✅ Inventory items migrated: ${result.migratedInventoryItems}`);
      console.log(`⚠️  Products skipped: ${result.skippedProducts.length}`);
      console.log(`❌ Errors: ${result.errors.length}`);

      if (result.errors.length > 0) {
        console.log('\n❌ Errors encountered:');
        result.errors.forEach(error => console.log(`  - ${error}`));
      }

      if (result.skippedProducts.length > 0) {
        console.log('\n⚠️  Skipped products:');
        result.skippedProducts.forEach(id => console.log(`  - ${id}`));
      }

      if (result.success) {
        console.log('\n🎉 Migration completed successfully!');
      } else {
        console.log('\n⚠️  Migration completed with errors.');
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`❌ Migration failed: ${errorMessage}`);
      result.errors.push(errorMessage);
    } finally {
      await prisma.$disconnect();
    }

    return result;
  }

  /**
   * Rollback migration (restore from backup)
   */
  async rollback(): Promise<{ success: boolean; message: string }> {
    try {
      if (!existsSync(this.backupFilePath)) {
        return { success: false, message: 'No backup file found for rollback' };
      }

      console.log('🔄 Rolling back migration...');
      
      // Note: This is a simple rollback that restores the JSON file
      // In a production system, you might want to also remove migrated database records
      const backupContent = readFileSync(this.backupFilePath, 'utf-8');
      writeFileSync(this.jsonFilePath, backupContent);
      
      console.log('✅ JSON file restored from backup');
      console.log('⚠️  Note: Database records were not automatically removed. Manual cleanup may be required.');
      
      return { success: true, message: 'Rollback completed successfully' };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`❌ Rollback failed: ${errorMessage}`);
      return { success: false, message: errorMessage };
    }
  }
}

// CLI interface
async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const skipBackup = args.includes('--skip-backup');
  const rollback = args.includes('--rollback');

  const migrator = new DataMigrator();

  if (rollback) {
    const result = await migrator.rollback();
    console.log(result.message);
    process.exit(result.success ? 0 : 1);
  } else {
    const result = await migrator.migrate({ dryRun, skipBackup });
    process.exit(result.success ? 0 : 1);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main().catch(console.error);
}

export { DataMigrator };