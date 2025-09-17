'use client';

import * as React from 'react';
import { BookOpenCheck, Filter, Loader2, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Book } from '@/lib/types';
import { ALL_BOOKS, GENRES } from '@/data/books';
import DashboardHeader from '@/app/components/dashboard-header';
import BookTable from '@/app/components/book-table';
import BookForm from '@/app/components/book-form';
import DeleteConfirmationDialog from '@/app/components/delete-confirmation-dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Pagination from '@/app/components/pagination';

const BOOKS_PER_PAGE = 10;

export default function Home() {
  const { toast } = useToast();
  const [books, setBooks] = React.useState<Book[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filters, setFilters] = React.useState({ genre: 'all', status: 'all' });
  const [currentPage, setCurrentPage] = React.useState(1);
  const [editingBook, setEditingBook] = React.useState<Book | null>(null);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [deletingBook, setDeletingBook] = React.useState<Book | null>(null);

  React.useEffect(() => {
    // Simulate API fetch
    setTimeout(() => {
      setBooks(ALL_BOOKS);
      setIsLoading(false);
    }, 1000);
  }, []);

  const handleAddBook = () => {
    setEditingBook(null);
    setIsFormOpen(true);
  };

  const handleEditBook = (book: Book) => {
    setEditingBook(book);
    setIsFormOpen(true);
  };

  const handleDeleteBook = (book: Book) => {
    setDeletingBook(book);
  };

  const confirmDelete = () => {
    if (!deletingBook) return;
    setBooks(books.filter((b) => b.id !== deletingBook.id));
    toast({
      title: 'Success!',
      description: `"${deletingBook.title}" has been deleted.`,
    });
    setDeletingBook(null);
  };

  const handleFormSubmit = (data: Omit<Book, 'id' | 'status'> & { status: string }) => {
    const bookData = { ...data, status: data.status as 'Available' | 'Issued' };

    if (editingBook) {
      setBooks(books.map((b) => (b.id === editingBook.id ? { ...b, ...bookData } : b)));
      toast({
        title: 'Book Updated!',
        description: `"${data.title}" has been successfully updated.`,
      });
    } else {
      const newBook = { ...bookData, id: crypto.randomUUID() };
      setBooks([newBook, ...books]);
      toast({
        title: 'Book Added!',
        description: `"${data.title}" has been successfully added.`,
      });
    }
    setIsFormOpen(false);
    setEditingBook(null);
  };

  const filteredBooks = React.useMemo(() => {
    return books
      .filter((book) =>
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .filter((book) => filters.genre === 'all' || book.genre === filters.genre)
      .filter((book) => filters.status === 'all' || book.status === filters.status);
  }, [books, searchTerm, filters]);

  const paginatedBooks = React.useMemo(() => {
    const startIndex = (currentPage - 1) * BOOKS_PER_PAGE;
    return filteredBooks.slice(startIndex, startIndex + BOOKS_PER_PAGE);
  }, [filteredBooks, currentPage]);

  const totalPages = Math.ceil(filteredBooks.length / BOOKS_PER_PAGE);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  const handleFilterChange = (type: 'genre' | 'status') => (value: string) => {
    setFilters((prev) => ({ ...prev, [type]: value }));
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardHeader onAddBook={handleAddBook} />
        
        <div className="mt-8 p-6 bg-card rounded-lg shadow-sm border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="relative md:col-span-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search by title or author..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="pl-10"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:col-span-2">
                <div className="flex items-center gap-2">
                    <Filter className="h-5 w-5 text-muted-foreground" />
                    <Select value={filters.genre} onValueChange={handleFilterChange('genre')}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Filter by genre" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Genres</SelectItem>
                            {GENRES.map(genre => <SelectItem key={genre} value={genre}>{genre}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex items-center gap-2">
                    <Filter className="h-5 w-5 text-muted-foreground" />
                    <Select value={filters.status} onValueChange={handleFilterChange('status')}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="Available">Available</SelectItem>
                            <SelectItem value="Issued">Issued</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
          </div>

          <BookTable
            books={paginatedBooks}
            isLoading={isLoading}
            onEdit={handleEditBook}
            onDelete={handleDeleteBook}
          />
          
          {totalPages > 1 && (
             <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
             />
          )}

        </div>
      </main>

      <BookForm
        key={editingBook?.id ?? 'new'}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editingBook}
      />

      <DeleteConfirmationDialog
        isOpen={!!deletingBook}
        onClose={() => setDeletingBook(null)}
        onConfirm={confirmDelete}
        bookName={deletingBook?.title}
      />
    </div>
  );
}
