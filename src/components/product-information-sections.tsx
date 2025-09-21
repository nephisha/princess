'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Package, Truck, Shield, Star, MessageCircle } from 'lucide-react';

interface ProductSpecs {
    material?: string;
    careInstructions?: string[];
    ageRange?: string;
    season?: string;
    occasion?: string;
    features?: string[];
    dimensions?: {
        length?: string;
        width?: string;
        weight?: string;
    };
}

interface Review {
    id: string;
    rating: number;
    title?: string;
    comment?: string;
    customerName: string;
    isVerified: boolean;
    createdAt: string;
    helpfulCount: number;
}

interface ProductInformationSectionsProps {
    description: string;
    specifications?: ProductSpecs;
    reviews?: Review[];
    averageRating?: number;
    totalReviews?: number;
    className?: string;
}

interface ExpandableSection {
    id: string;
    title: string;
    icon: React.ReactNode;
    content: React.ReactNode;
    defaultExpanded?: boolean;
}

export default function ProductInformationSections({
    description,
    specifications,
    reviews = [],
    averageRating = 0,
    totalReviews = 0,
    className = ''
}: ProductInformationSectionsProps) {
    const [expandedSections, setExpandedSections] = useState<Set<string>>(
        new Set(['description']) // Description expanded by default
    );

    const toggleSection = (sectionId: string) => {
        const newExpanded = new Set(expandedSections);
        if (newExpanded.has(sectionId)) {
            newExpanded.delete(sectionId);
        } else {
            newExpanded.add(sectionId);
        }
        setExpandedSections(newExpanded);
    };

    // Format rating display
    const renderStars = (rating: number, size: 'sm' | 'md' = 'sm') => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        const starSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

        // Full stars
        for (let i = 0; i < fullStars; i++) {
            stars.push(
                <Star key={`full-${i}`} className={`${starSize} fill-yellow-400 text-yellow-400`} />
            );
        }

        // Half star
        if (hasHalfStar) {
            stars.push(
                <div key="half" className={`relative ${starSize}`}>
                    <Star className={`${starSize} text-gray-300`} />
                    <div className="absolute inset-0 overflow-hidden w-1/2">
                        <Star className={`${starSize} fill-yellow-400 text-yellow-400`} />
                    </div>
                </div>
            );
        }

        // Empty stars
        for (let i = 0; i < emptyStars; i++) {
            stars.push(
                <Star key={`empty-${i}`} className={`${starSize} text-gray-300`} />
            );
        }

        return stars;
    };

    // Create sections array
    const sections: ExpandableSection[] = [
        {
            id: 'description',
            title: 'Product Description',
            icon: <Package className="w-5 h-5" />,
            content: (
                <div className="prose prose-sm max-w-none">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {description || 'No description available.'}
                    </p>
                </div>
            ),
            defaultExpanded: true
        },
        {
            id: 'specifications',
            title: 'Specifications & Care',
            icon: <Shield className="w-5 h-5" />,
            content: (
                <div className="space-y-4">
                    {specifications?.material && (
                        <div>
                            <h4 className="font-medium text-gray-900 mb-1">Material</h4>
                            <p className="text-gray-700">{specifications.material}</p>
                        </div>
                    )}

                    {specifications?.ageRange && (
                        <div>
                            <h4 className="font-medium text-gray-900 mb-1">Age Range</h4>
                            <p className="text-gray-700">{specifications.ageRange}</p>
                        </div>
                    )}

                    {specifications?.season && (
                        <div>
                            <h4 className="font-medium text-gray-900 mb-1">Season</h4>
                            <p className="text-gray-700">{specifications.season}</p>
                        </div>
                    )}

                    {specifications?.occasion && (
                        <div>
                            <h4 className="font-medium text-gray-900 mb-1">Occasion</h4>
                            <p className="text-gray-700">{specifications.occasion}</p>
                        </div>
                    )}

                    {specifications?.features && specifications.features.length > 0 && (
                        <div>
                            <h4 className="font-medium text-gray-900 mb-2">Features</h4>
                            <ul className="list-disc list-inside space-y-1 text-gray-700">
                                {specifications.features.map((feature, index) => (
                                    <li key={index}>{feature}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {specifications?.careInstructions && specifications.careInstructions.length > 0 && (
                        <div>
                            <h4 className="font-medium text-gray-900 mb-2">Care Instructions</h4>
                            <ul className="list-disc list-inside space-y-1 text-gray-700">
                                {specifications.careInstructions.map((instruction, index) => (
                                    <li key={index}>{instruction}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {specifications?.dimensions && (
                        <div>
                            <h4 className="font-medium text-gray-900 mb-2">Dimensions</h4>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                {specifications.dimensions.length && (
                                    <div>
                                        <span className="text-gray-600">Length:</span>
                                        <span className="ml-2 text-gray-900">{specifications.dimensions.length}</span>
                                    </div>
                                )}
                                {specifications.dimensions.width && (
                                    <div>
                                        <span className="text-gray-600">Width:</span>
                                        <span className="ml-2 text-gray-900">{specifications.dimensions.width}</span>
                                    </div>
                                )}
                                {specifications.dimensions.weight && (
                                    <div>
                                        <span className="text-gray-600">Weight:</span>
                                        <span className="ml-2 text-gray-900">{specifications.dimensions.weight}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {!specifications && (
                        <p className="text-gray-500 italic">No specifications available.</p>
                    )}
                </div>
            )
        },
        {
            id: 'size-guide',
            title: 'Size Guide',
            icon: <Truck className="w-5 h-5" />,
            content: (
                <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h4 className="font-medium text-blue-900 mb-2">Kids Dress Size Chart</h4>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm">
                                <thead>
                                    <tr className="border-b border-blue-200">
                                        <th className="text-left py-2 px-3 font-medium text-blue-900">Size</th>
                                        <th className="text-left py-2 px-3 font-medium text-blue-900">Age</th>
                                        <th className="text-left py-2 px-3 font-medium text-blue-900">Height (cm)</th>
                                        <th className="text-left py-2 px-3 font-medium text-blue-900">Chest (cm)</th>
                                    </tr>
                                </thead>
                                <tbody className="text-gray-700">
                                    <tr className="border-b border-blue-100">
                                        <td className="py-2 px-3">XS</td>
                                        <td className="py-2 px-3">2-3 years</td>
                                        <td className="py-2 px-3">92-98</td>
                                        <td className="py-2 px-3">52-54</td>
                                    </tr>
                                    <tr className="border-b border-blue-100">
                                        <td className="py-2 px-3">S</td>
                                        <td className="py-2 px-3">4-5 years</td>
                                        <td className="py-2 px-3">104-110</td>
                                        <td className="py-2 px-3">56-58</td>
                                    </tr>
                                    <tr className="border-b border-blue-100">
                                        <td className="py-2 px-3">M</td>
                                        <td className="py-2 px-3">6-7 years</td>
                                        <td className="py-2 px-3">116-122</td>
                                        <td className="py-2 px-3">60-62</td>
                                    </tr>
                                    <tr className="border-b border-blue-100">
                                        <td className="py-2 px-3">L</td>
                                        <td className="py-2 px-3">8-9 years</td>
                                        <td className="py-2 px-3">128-134</td>
                                        <td className="py-2 px-3">64-66</td>
                                    </tr>
                                    <tr>
                                        <td className="py-2 px-3">XL</td>
                                        <td className="py-2 px-3">10-11 years</td>
                                        <td className="py-2 px-3">140-146</td>
                                        <td className="py-2 px-3">68-70</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="text-sm text-gray-600">
                        <p className="mb-2"><strong>Measuring Tips:</strong></p>
                        <ul className="list-disc list-inside space-y-1">
                            <li>Measure your child while they're wearing light clothing</li>
                            <li>Keep the measuring tape snug but not tight</li>
                            <li>For chest measurement, measure around the fullest part</li>
                            <li>If measurements fall between sizes, choose the larger size</li>
                        </ul>
                    </div>
                </div>
            )
        },
        {
            id: 'reviews',
            title: `Customer Reviews (${totalReviews})`,
            icon: <MessageCircle className="w-5 h-5" />,
            content: (
                <div className="space-y-6">
                    {/* Reviews Summary */}
                    {totalReviews > 0 && (
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2">
                                <div className="flex">
                                    {renderStars(averageRating, 'md')}
                                </div>
                                <span className="text-lg font-semibold text-gray-900">
                                    {averageRating.toFixed(1)}
                                </span>
                            </div>
                            <div className="text-sm text-gray-600">
                                Based on {totalReviews} review{totalReviews !== 1 ? 's' : ''}
                            </div>
                        </div>
                    )}

                    {/* Individual Reviews */}
                    {reviews.length > 0 ? (
                        <div className="space-y-4">
                            {reviews.slice(0, 3).map((review) => (
                                <div key={review.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                                    <div className="flex items-start justify-between mb-2">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <div className="flex">
                                                    {renderStars(review.rating)}
                                                </div>
                                                <span className="text-sm font-medium text-gray-900">
                                                    {review.customerName}
                                                </span>
                                                {review.isVerified && (
                                                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                                                        Verified Purchase
                                                    </span>
                                                )}
                                            </div>
                                            {review.title && (
                                                <h5 className="font-medium text-gray-900 mb-1">{review.title}</h5>
                                            )}
                                        </div>
                                        <span className="text-sm text-gray-500">
                                            {new Date(review.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>

                                    {review.comment && (
                                        <p className="text-gray-700 text-sm leading-relaxed mb-2">
                                            {review.comment}
                                        </p>
                                    )}

                                    {review.helpfulCount > 0 && (
                                        <div className="text-xs text-gray-500">
                                            {review.helpfulCount} people found this helpful
                                        </div>
                                    )}
                                </div>
                            ))}

                            {reviews.length > 3 && (
                                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                                    View all {totalReviews} reviews
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500 mb-2">No reviews yet</p>
                            <p className="text-sm text-gray-400">Be the first to review this product</p>
                        </div>
                    )}
                </div>
            )
        }
    ];

    return (
        <div className={`product-information-sections ${className}`}>
            <div className="space-y-1">
                {sections.map((section) => {
                    const isExpanded = expandedSections.has(section.id);

                    return (
                        <div key={section.id} className="border border-gray-200 rounded-lg overflow-hidden">
                            <button
                                onClick={() => toggleSection(section.id)}
                                className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors duration-200"
                                aria-expanded={isExpanded}
                                aria-controls={`section-${section.id}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="text-gray-600">
                                        {section.icon}
                                    </div>
                                    <h3 className="font-medium text-gray-900 text-left">
                                        {section.title}
                                    </h3>
                                </div>

                                <div className="text-gray-400">
                                    {isExpanded ? (
                                        <ChevronUp className="w-5 h-5" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5" />
                                    )}
                                </div>
                            </button>

                            {isExpanded && (
                                <div
                                    id={`section-${section.id}`}
                                    className="px-4 pb-4 bg-white border-t border-gray-100"
                                >
                                    {section.content}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}