import React from 'react';
import { formatDate } from '../../utils/helpers';

const ReviewList = ({ reviews }) => {
  if (!reviews || reviews.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No reviews yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map(review => (
        <div key={review._id} className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-600">
          {/* Header */}
          <div className="flex justify-between items-start mb-3">
            <div>
              <h4 className="font-semibold text-gray-900">{review.user?.name}</h4>
              <p className="text-sm text-gray-600">{formatDate(review.createdAt)}</p>
            </div>
            <div className="text-yellow-400">
              {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
            </div>
          </div>

          {/* Comment */}
          <p className="text-gray-700">{review.comment}</p>

          {/* Helpful */}
          <div className="mt-4 flex gap-4 text-sm">
            <button className="text-gray-600 hover:text-blue-600 transition">
              👍 Helpful
            </button>
            <button className="text-gray-600 hover:text-red-600 transition">
              👎 Not Helpful
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ReviewList;