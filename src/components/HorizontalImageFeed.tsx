'use client';

import { useRef, useState, useEffect } from 'react';
import { FeedCard } from '@/components/FeedCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalImageFeedProps {
    items: any[];
}

export function HorizontalImageFeed({ items }: HorizontalImageFeedProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);

    const checkScroll = () => {
        if (scrollRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
        }
    };

    useEffect(() => {
        checkScroll();
        window.addEventListener('resize', checkScroll);
        return () => window.removeEventListener('resize', checkScroll);
    }, [items]);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const { current } = scrollRef;
            const scrollAmount = direction === 'left' ? -350 : 350;
            current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    if (!items || items.length === 0) return null;

    return (
        <div className="relative group">
            {canScrollLeft && (
                <button
                    onClick={() => scroll('left')}
                    className="absolute left-2 md:-left-4 top-1/2 -translate-y-1/2 z-10 w-10 md:w-12 h-10 md:h-12 flex items-center justify-center rounded-full bg-card/90 border border-primary/50 text-foreground backdrop-blur-md shadow-md shadow-primary/20 opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-primary-foreground hover:scale-110"
                    aria-label="Листать назад"
                >
                    <ChevronLeft size={24} className="mr-0.5" />
                </button>
            )}

            <div
                ref={scrollRef}
                onScroll={checkScroll}
                className="flex gap-4 overflow-x-auto pb-6 pt-2 snap-x snap-mandatory scrollbar-hide scroll-smooth px-1"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {items.map((item) => (
                    <div key={item.id} className="flex-shrink-0 w-[280px] md:w-[320px] snap-start">
                        <FeedCard item={item} />
                    </div>
                ))}
            </div>

            {canScrollRight && (
                <button
                    onClick={() => scroll('right')}
                    className="absolute right-2 md:-right-4 top-1/2 -translate-y-1/2 z-10 w-10 md:w-12 h-10 md:h-12 flex items-center justify-center rounded-full bg-card/90 border border-primary/50 text-foreground backdrop-blur-md shadow-md shadow-primary/20 opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-primary-foreground hover:scale-110"
                    aria-label="Листать вперед"
                >
                    <ChevronRight size={24} className="ml-0.5" />
                </button>
            )}
        </div>
    );
}
