import { Star } from "lucide-react";
import { Review } from "@/data/movies";

const ReviewCard = ({ review }: { review: Review }) => {
  return (
    <div className="bg-card rounded-2xl p-4 border border-border shadow-sm">
      <div className="flex items-center gap-3 mb-3">
        <img
          src={review.avatar}
          alt={review.user}
          className="w-10 h-10 rounded-full bg-muted"
        />
        <div>
          <p className="font-bold text-sm text-card-foreground">{review.user}</p>
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-3 w-3 ${i < review.rating ? "fill-secondary text-secondary" : "text-muted"}`}
              />
            ))}
          </div>
        </div>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
    </div>
  );
};

export default ReviewCard;
