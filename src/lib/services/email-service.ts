import nodemailer from 'nodemailer'

export interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

export interface VerificationEmailData {
  name: string
  email: string
  verificationUrl: string
}

export class EmailService {
  private static transporter: nodemailer.Transporter | null = null

  private static getTransporter() {
    if (!this.transporter) {
      // In development, use console logging
      if (process.env.NODE_ENV === 'development') {
        this.transporter = nodemailer.createTransport({
          streamTransport: true,
          newline: 'unix',
          buffer: true
        })
      } else {
        // In production, configure with your email service
        // Example for Gmail/Google Workspace:
        this.transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD,
          },
        })

        // Example for SMTP:
        // this.transporter = nodemailer.createTransporter({
        //   host: process.env.SMTP_HOST,
        //   port: parseInt(process.env.SMTP_PORT || '587'),
        //   secure: process.env.SMTP_SECURE === 'true',
        //   auth: {
        //     user: process.env.SMTP_USER,
        //     pass: process.env.SMTP_PASSWORD,
        //   },
        // })
      }
    }
    return this.transporter
  }

  static async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const transporter = this.getTransporter()

      const mailOptions = {
        from: process.env.EMAIL_FROM || 'Kids Dress Store <noreply@kidsdressstore.com>',
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      }

      if (process.env.NODE_ENV === 'development') {
        console.log('📧 Email would be sent in production:')
        console.log('To:', options.to)
        console.log('Subject:', options.subject)
        console.log('HTML:', options.html)
        return true
      }

      if (!transporter) {
        throw new Error('Email transporter not configured')
      }

      const result = await transporter.sendMail(mailOptions)
      console.log('Email sent successfully:', result.messageId)
      return true
    } catch (error) {
      console.error('Failed to send email:', error)
      return false
    }
  }

  static async sendVerificationEmail(data: VerificationEmailData): Promise<boolean> {
    const html = this.generateVerificationEmailHTML(data)
    const text = this.generateVerificationEmailText(data)

    return this.sendEmail({
      to: data.email,
      subject: 'Verify Your Email - Kids Dress Store',
      html,
      text,
    })
  }

  static async sendWelcomeEmail(name: string, email: string): Promise<boolean> {
    const html = this.generateWelcomeEmailHTML(name)
    const text = this.generateWelcomeEmailText(name)

    return this.sendEmail({
      to: email,
      subject: 'Welcome to Kids Dress Store!',
      html,
      text,
    })
  }

  private static generateVerificationEmailHTML(data: VerificationEmailData): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Email</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .button { display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>👗 Kids Dress Store</h1>
          </div>
          <div class="content">
            <h2>Hi ${data.name}!</h2>
            <p>Welcome to Kids Dress Store! We're excited to have you join our community.</p>
            <p>To complete your registration and start shopping for beautiful kids' dresses, please verify your email address by clicking the button below:</p>
            
            <div style="text-align: center;">
              <a href="${data.verificationUrl}" class="button">Verify Email Address</a>
            </div>
            
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #4f46e5;">${data.verificationUrl}</p>
            
            <p><strong>This link will expire in 24 hours.</strong></p>
            
            <p>If you didn't create an account with us, please ignore this email.</p>
            
            <p>Happy shopping!<br>The Kids Dress Store Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Kids Dress Store. All rights reserved.</p>
            <p>If you have any questions, contact us at support@kidsdressstore.com</p>
          </div>
        </div>
      </body>
      </html>
    `
  }

  private static generateVerificationEmailText(data: VerificationEmailData): string {
    return `
Hi ${data.name}!

Welcome to Kids Dress Store! We're excited to have you join our community.

To complete your registration and start shopping for beautiful kids' dresses, please verify your email address by visiting this link:

${data.verificationUrl}

This link will expire in 24 hours.

If you didn't create an account with us, please ignore this email.

Happy shopping!
The Kids Dress Store Team

© ${new Date().getFullYear()} Kids Dress Store. All rights reserved.
If you have any questions, contact us at support@kidsdressstore.com
    `
  }

  private static generateWelcomeEmailHTML(name: string): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Kids Dress Store</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .button { display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
          .feature { background: white; padding: 15px; margin: 10px 0; border-radius: 6px; border-left: 4px solid #4f46e5; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Kids Dress Store!</h1>
          </div>
          <div class="content">
            <h2>Hi ${name}!</h2>
            <p>Your email has been verified successfully! Welcome to our community of parents who love dressing their little ones in beautiful, comfortable clothes.</p>
            
            <h3>What's next?</h3>
            
            <div class="feature">
              <h4>🛍️ Start Shopping</h4>
              <p>Browse our collection of adorable dresses for kids of all ages.</p>
            </div>
            
            <div class="feature">
              <h4>❤️ Create Your Wishlist</h4>
              <p>Save your favorite items and get notified when they go on sale.</p>
            </div>
            
            <div class="feature">
              <h4>📱 Mobile Friendly</h4>
              <p>Shop on the go with our mobile-optimized website.</p>
            </div>
            
            <div class="feature">
              <h4>🚚 Fast Delivery</h4>
              <p>Quick delivery across India with tracking information.</p>
            </div>
            
            <div style="text-align: center;">
              <a href="${process.env.NEXTAUTH_URL || 'https://kidsdressstore.com'}" class="button">Start Shopping Now</a>
            </div>
            
            <p>If you have any questions, our customer support team is here to help!</p>
            
            <p>Happy shopping!<br>The Kids Dress Store Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Kids Dress Store. All rights reserved.</p>
            <p>Contact us: support@kidsdressstore.com | +91 98765 43210</p>
          </div>
        </div>
      </body>
      </html>
    `
  }

  private static generateWelcomeEmailText(name: string): string {
    return `
Hi ${name}!

Your email has been verified successfully! Welcome to our community of parents who love dressing their little ones in beautiful, comfortable clothes.

What's next?

🛍️ Start Shopping
Browse our collection of adorable dresses for kids of all ages.

❤️ Create Your Wishlist
Save your favorite items and get notified when they go on sale.

📱 Mobile Friendly
Shop on the go with our mobile-optimized website.

🚚 Fast Delivery
Quick delivery across India with tracking information.

Visit us at: ${process.env.NEXTAUTH_URL || 'https://kidsdressstore.com'}

If you have any questions, our customer support team is here to help!

Happy shopping!
The Kids Dress Store Team

© ${new Date().getFullYear()} Kids Dress Store. All rights reserved.
Contact us: support@kidsdressstore.com | +91 98765 43210
    `
  }
}