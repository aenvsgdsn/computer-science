import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flashcard } from "./Flashcard";
import { FlashcardData } from "@/data/cs-jargon-content";
import { ChevronLeft, ChevronRight, Shuffle, RotateCcw } from "lucide-react";

interface FlashcardDeckProps {
  cards: FlashcardData[];
  levelName: string;
}

export const FlashcardDeck = ({ cards, levelName }: FlashcardDeckProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffledCards, setShuffledCards] = useState<FlashcardData[]>(cards);

  // Get unique categories
  const categories = useMemo(() => {
    return [...new Set(cards.map(card => card.category))];
  }, [cards]);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Filter cards by category
  const displayCards = useMemo(() => {
    const filtered = selectedCategory 
      ? shuffledCards.filter(card => card.category === selectedCategory)
      : shuffledCards;
    return filtered;
  }, [shuffledCards, selectedCategory]);

  const handleShuffle = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setShuffledCards(shuffled);
    setIsShuffled(true);
    setCurrentIndex(0);
  };

  const handleReset = () => {
    setShuffledCards(cards);
    setIsShuffled(false);
    setCurrentIndex(0);
    setSelectedCategory(null);
  };

  const goToNext = () => {
    if (currentIndex < displayCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // Reset index when category changes
  const handleCategoryChange = (category: string | null) => {
    setSelectedCategory(category);
    setCurrentIndex(0);
  };

  if (displayCards.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">No flashcards available for this category.</p>
          <Button variant="outline" onClick={handleReset} className="mt-4">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset Filters
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle className="text-lg">
            {levelName} Flashcards
            {isShuffled && (
              <Badge variant="secondary" className="ml-2">Shuffled</Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleShuffle}>
              <Shuffle className="w-4 h-4 mr-1" />
              Shuffle
            </Button>
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 mr-1" />
              Reset
            </Button>
          </div>
        </div>
        
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mt-4">
          <Badge
            variant={selectedCategory === null ? "default" : "outline"}
            className="cursor-pointer transition-colors"
            onClick={() => handleCategoryChange(null)}
          >
            All ({cards.length})
          </Badge>
          {categories.map(category => (
            <Badge
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              className="cursor-pointer transition-colors"
              onClick={() => handleCategoryChange(category)}
            >
              {category} ({cards.filter(c => c.category === category).length})
            </Badge>
          ))}
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {/* Flashcard Display */}
        <Flashcard
          card={displayCards[currentIndex]}
          index={currentIndex}
          total={displayCards.length}
        />

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={goToPrevious}
            disabled={currentIndex === 0}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </Button>

          {/* Progress Dots */}
          <div className="flex items-center gap-1 max-w-[200px] overflow-hidden">
            {displayCards.length <= 10 ? (
              displayCards.map((_, idx) => (
                <button
                  key={idx}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    idx === currentIndex ? "bg-primary" : "bg-muted"
                  }`}
                  onClick={() => setCurrentIndex(idx)}
                />
              ))
            ) : (
              <span className="text-sm text-muted-foreground">
                {currentIndex + 1} / {displayCards.length}
              </span>
            )}
          </div>

          <Button
            variant="outline"
            onClick={goToNext}
            disabled={currentIndex === displayCards.length - 1}
          >
            Next
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
