import React from 'react';
import useAuth from '../../hooks/useAuth';
import Button from '../common/Button';

const ProfileView = ({ onEdit }) => {
  const { user } = useAuth();

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <Button onClick={onEdit} variant="primary">
          Edit Profile
        </Button>
      </div>

      {/* Profile Info */}
      <div className="space-y-6">
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white text-3xl font-bold">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{user?.name}</h2>
            <p className="text-gray-600">{user?.email}</p>
            <p className="text-sm text-gray-500 capitalize">Role: {user?.role}</p>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t pt-6">
          <div>
            <label className="text-sm font-semibold text-gray-700">Email</label>
            <p className="text-gray-900">{user?.email}</p>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Phone</label>
            <p className="text-gray-900">{user?.phone || 'Not provided'}</p>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Bio</label>
            <p className="text-gray-900">{user?.bio || 'No bio provided'}</p>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Location</label>
            <p className="text-gray-900">{user?.location || 'Not provided'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;