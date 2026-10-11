declare module 'virtual:book-index' {
  const books: {
    id: string;
    meta: unknown;
    chapters: { id: string; title: string; words: number }[];
  }[];
  export default books;
}
