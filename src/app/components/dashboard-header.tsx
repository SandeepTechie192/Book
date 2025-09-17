import { Button } from '@/components/ui/button';
import { BookOpenCheck, Plus } from 'lucide-react';

type DashboardHeaderProps = {
  onAddBook: () => void;
};

export default function DashboardHeader({ onAddBook }: DashboardHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <BookOpenCheck className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold text-foreground tracking-tight">
          BookWise Dashboard
        </h1>
      </div>
      <Button onClick={onAddBook}>
        <Plus className="mr-2 h-4 w-4" />
        Add New Book
      </Button>
    </div>
  );
}
