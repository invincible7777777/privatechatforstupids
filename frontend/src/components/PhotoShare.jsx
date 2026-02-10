import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PhotoShare = ({ username, onPhotoShared, onClose }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);

  const onDrop = async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    
    // Show preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('username', username);

      const response = await axios.post(`${API}/upload/photo`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        toast.success('Photo uploaded!');
        onPhotoShared(response.data.url);
      }
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error('Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp']
    },
    maxFiles: 1,
    disabled: uploading
  });

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-testid="photo-share-modal"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold gradient-text flex items-center gap-2">
            <ImageIcon className="w-6 h-6" />
            Share Photo
          </h2>
          <button
            onClick={onClose}
            data-testid="close-photo-modal-btn"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all
            ${isDragActive 
              ? 'border-fuchsia-500 bg-fuchsia-50' 
              : 'border-gray-300 hover:border-fuchsia-400 hover:bg-gray-50'
            }
            ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          data-testid="photo-dropzone"
        >
          <input {...getInputProps()} />
          
          {preview ? (
            <div className="space-y-4">
              <img 
                src={preview} 
                alt="Preview" 
                className="max-w-full h-auto rounded-lg mx-auto"
              />
              {uploading ? (
                <p className="text-gray-600">Uploading...</p>
              ) : (
                <p className="text-green-600 font-semibold">Photo uploaded! ✓</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <Upload className="w-16 h-16 mx-auto text-gray-400" />
              <div>
                <p className="text-lg font-semibold text-gray-700 mb-1">
                  {isDragActive ? 'Drop the photo here' : 'Drag & drop a photo'}
                </p>
                <p className="text-sm text-gray-500">
                  or click to browse
                </p>
              </div>
              <p className="text-xs text-gray-400">
                PNG, JPG, GIF, WEBP up to 10MB
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default PhotoShare;
