'use server';

/**
 * @fileOverview Filters a list of books based on genre and availability status.
 *
 * - filterBooks - A function that filters books based on specified criteria.
 * - FilterBooksInput - The input type for the filterBooks function.
 * - FilterBooksOutput - The return type for the filterBooks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FilterBooksInputSchema = z.object({
  books: z.array(
    z.object({
      title: z.string(),
      author: z.string(),
      genre: z.string(),
      publishedYear: z.number(),
      status: z.enum(['Available', 'Issued']),
    })
  ).describe('An array of book objects to filter.'),
  genre: z.string().optional().describe('The genre to filter by.'),
  status: z.enum(['Available', 'Issued']).optional().describe('The availability status to filter by.'),
});
export type FilterBooksInput = z.infer<typeof FilterBooksInputSchema>;

const FilterBooksOutputSchema = z.array(
  z.object({
    title: z.string(),
    author: z.string(),
    genre: z.string(),
    publishedYear: z.number(),
    status: z.enum(['Available', 'Issued']),
  })
);
export type FilterBooksOutput = z.infer<typeof FilterBooksOutputSchema>;

export async function filterBooks(input: FilterBooksInput): Promise<FilterBooksOutput> {
  return filterBooksFlow(input);
}

const prompt = ai.definePrompt({
  name: 'filterBooksPrompt',
  input: {schema: FilterBooksInputSchema},
  output: {schema: FilterBooksOutputSchema},
  prompt: `You are a book filtering expert.

  You will receive a list of books, a genre, and a status.
  You will return a list of books that match the genre and status.

  If the genre is not specified, return books that match the status.
  If the status is not specified, return books that match the genre.
  If neither the genre nor status is specified, return all books.

  Here is the list of books:
  {{#each books}}
  Title: {{{title}}}, Author: {{{author}}}, Genre: {{{genre}}}, Published Year: {{{publishedYear}}}, Status: {{{status}}}
  {{/each}}

  Genre: {{{genre}}}
  Status: {{{status}}}

  Return the books that match the criteria in the same format as the input.
  [
    {
      "title": "{{title}}",
      "author": "{{author}}",
      "genre": "{{genre}}",
      "publishedYear": {{publishedYear}},
      "status": "{{status}}"
    },
  ]
  `,
});

const filterBooksFlow = ai.defineFlow(
  {
    name: 'filterBooksFlow',
    inputSchema: FilterBooksInputSchema,
    outputSchema: FilterBooksOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
