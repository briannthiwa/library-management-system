import { useEffect, useReducer } from 'react';
import { ReadingListContext } from './ReadingListContextState.js';

const STORAGE_KEY = 'readingList';

function readInitialReadingList() {
  try {
    const storedList = localStorage.getItem(STORAGE_KEY);
    if (!storedList) return [];

    const parsedList = JSON.parse(storedList);
    if (!Array.isArray(parsedList)) {
      throw new Error('Stored reading list must be an array.');
    }

    return parsedList.filter(
      (book) =>
        book &&
        (typeof book.id === 'number' || typeof book.id === 'string') &&
        typeof book.title === 'string' &&
        typeof book.author === 'string',
    );
  } catch (error) {
    console.error('Unable to restore the reading list from localStorage.', error);
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (state.some((book) => String(book.id) === String(action.book.id))) {
        return state;
      }
      return [...state, action.book];
    case 'REMOVE_BOOK':
      return state.filter((book) => String(book.id) !== String(action.bookId));
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    readInitialReadingList,
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    } catch (error) {
      console.error('Unable to save the reading list to localStorage.', error);
    }
  }, [readingList]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', book });
  const removeBook = (bookId) => dispatch({ type: 'REMOVE_BOOK', bookId });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });

  return (
    <ReadingListContext.Provider
      value={{ readingList, dispatch, addBook, removeBook, clearList }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

