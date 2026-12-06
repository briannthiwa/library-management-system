import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getErrorMessage(error, fallback) {
  const message = error.response?.data?.message || error.message || fallback;
  return Array.isArray(message) ? message.join(', ') : message;
}

function BookReviewForm({ bookId, refreshKey, onReviewSubmitted }) {
  const accessToken = localStorage.getItem('access_token');
  const [status, setStatus] = useState(accessToken ? 'checking' : 'signed-out');
  const [myReview, setMyReview] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!accessToken) {
      return undefined;
    }

    const controller = new AbortController();

    axios
      .get(`${API_URL}/books/${bookId}/reviews/mine`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: controller.signal,
      })
      .then((response) => {
        if (controller.signal.aborted) return;
        const review = response.data?.review ?? null;
        setMyReview(review);
        if (review) {
          setRating(review.rating);
          setComment(review.comment || '');
          setStatus('reviewed');
        } else {
          setStatus('available');
        }
      })
      .catch((requestError) => {
        if (controller.signal.aborted || axios.isCancel(requestError)) return;
        if (requestError.response?.status === 403) {
          setStatus('not-patron');
          return;
        }
        if (requestError.response?.status === 401) {
          setStatus('session-expired');
          return;
        }
        setError(getErrorMessage(requestError, 'Unable to check your review.'));
        setStatus('error');
      });

    return () => controller.abort();
  }, [accessToken, bookId, refreshKey]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await axios.post(
        `${API_URL}/books/${bookId}/reviews`,
        { rating, comment: comment.trim() || undefined },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      setMyReview(response.data);
      setStatus('reviewed');
      onReviewSubmitted();
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to submit your review.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === 'checking') {
    return <p className="mt-5 text-sm text-stone-500">Checking your review status...</p>;
  }

  if (status === 'signed-out' || status === 'session-expired') {
    return (
      <p className="mt-5 text-sm text-stone-600">
        <Link
          to="/login"
          state={{ from: { pathname: `/books/${bookId}` } }}
          className="font-semibold text-amber-800 hover:text-amber-900"
        >
          Log in
        </Link>{' '}
        as a patron to rate and review this book.
      </p>
    );
  }

  if (status === 'not-patron') {
    return <p className="mt-5 text-sm text-stone-500">Reviews can be submitted by patron accounts.</p>;
  }

  if (status === 'reviewed' && myReview) {
    return (
      <p role="status" className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
        You have reviewed this book. Thank you for sharing your thoughts.
      </p>
    );
  }

  if (status === 'error') {
    return (
      <p role="alert" className="mt-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
        {error}
      </p>
    );
  }

  return (
    <form className="mt-6 border-t border-stone-100 pt-6" onSubmit={handleSubmit}>
      <h3 className="text-base font-semibold text-stone-900">Share your review</h3>
      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-medium text-stone-700">Your rating</legend>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
              aria-pressed={rating === value}
              onClick={() => setRating(value)}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                rating === value
                  ? 'border-amber-800 bg-amber-800 text-white'
                  : 'border-stone-300 bg-white text-stone-700 hover:bg-amber-50'
              }`}
            >
              {value} {value === 1 ? 'star' : 'stars'}
            </button>
          ))}
        </div>
      </fieldset>

      <label
        htmlFor={`review-comment-${bookId}`}
        className="mb-1.5 mt-4 block text-sm font-medium text-stone-700"
      >
        Comment <span className="font-normal text-stone-500">(optional)</span>
      </label>
      <textarea
        id={`review-comment-${bookId}`}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={1000}
        rows={4}
        placeholder="What did you think of this book?"
        className="w-full resize-y rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20"
      />
      <p className="mt-1 text-right text-xs text-stone-500">{comment.length}/1000</p>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-4 rounded-lg bg-amber-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-900 disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? 'Submitting...' : 'Submit review'}
      </button>
    </form>
  );
}

export default BookReviewForm;
