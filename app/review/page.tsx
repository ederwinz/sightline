import { Footer } from "@/components/Footer";
import { ReviewQueue } from "@/components/ReviewQueue";

export default function ReviewPage() {
  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-[1040px] px-5 pb-20 pt-10 sm:px-8">
        <ReviewQueue />
        <Footer />
      </div>
    </div>
  );
}
