import { useState } from "react";
import { motion } from "framer-motion";
import { FlashcardData } from "@/data/cs-jargon-content";
import { RotateCw } from "lucide-react";

interface FlashcardProps {
  card: FlashcardData;
  index: number;
  total: number;
}

export const Flashcard = ({ card, index, total }: FlashcardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Card Counter */}
      <div className="text-center mb-4">
        <span className="text-sm text-muted-foreground">
          Card {index + 1} of {total}
        </span>
      </div>

      {/* Flip Card Container */}
      <div
        className="relative h-64 cursor-pointer perspective-1000"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <motion.div
          className="w-full h-full relative"
          style={{ transformStyle: "preserve-3d" }}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
        >
          {/* Front Side - Term */}
          <div
            className="absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-secondary/10 border-2 border-primary/20 flex flex-col items-center justify-center p-6 backface-hidden"
            style={{ backfaceVisibility: "hidden" }}
          >
            <span className="text-xs font-medium text-primary/60 uppercase tracking-wider mb-2">
              {card.category}
            </span>
            <h3 className="text-2xl md:text-3xl font-bold text-center text-foreground">
              {card.term}
            </h3>
            <div className="absolute bottom-4 flex items-center gap-2 text-muted-foreground text-sm">
              <RotateCw className="w-4 h-4" />
              <span>Tap to flip</span>
            </div>
          </div>

          {/* Back Side - Definition */}
          <div
            className="absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-br from-secondary/10 via-accent/5 to-primary/10 border-2 border-secondary/20 flex flex-col items-center justify-center p-6 backface-hidden"
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          >
            <span className="text-xs font-medium text-secondary/60 uppercase tracking-wider mb-2">
              Definition
            </span>
            <p className="text-lg md:text-xl text-center text-foreground mb-4">
              {card.definition}
            </p>
            <div className="mt-2 p-3 bg-muted/50 rounded-lg w-full">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Example
              </span>
              <p className="text-sm text-foreground/80 italic mt-1">
                "{card.example}"
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
