import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintCategories } from '../../data/uttarakhand';
import {
  Droplets,
  Zap,
  Route,
  Trash2,
  Waves,
  Lightbulb,
  Bus,
  AlertTriangle,
  HelpCircle,
  Camera,
  Upload,
  X,
  ArrowLeft,
  Send,
} from 'lucide-react';

const iconMap: Record<string, any> = {
  Droplets, Zap, Route, Trash2, Waves, Lightbulb, Bus, AlertTriangle, HelpCircle,
};

export default function FileComplaint() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !description) return;
    setSubmitting(true);
    
    try {
      // Get the token from localStorage
      const token = localStorage.getItem('urbsight_token');

      const response = await fetch('http://localhost:5000/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Send the token in the Authorization header
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          category,
          location,
          description,
          photo // This is already a base64 string from your handlePhotoCapture
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit complaint');
      }

      setSuccess(true);
    } catch (error) {
      console.error('Error submitting complaint:', error);
      alert('Could not file complaint. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[80vh]">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
            <Send className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Complaint Filed Successfully!</h2>
          <p className="text-slate-500 mb-6">Your complaint has been submitted and is pending verification.</p>
          <p className="text-sm text-slate-400 mb-6">You will receive an email notification once it is verified and initiated.</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigate('/complaints')}
              className="px-5 py-2.5 bg-emerald-500 text-white rounded-lg font-medium hover:bg-emerald-600 transition-colors"
            >
              Track Complaints
            </button>
            <button
              onClick={() => {
                setSuccess(false);
                setCategory('');
                setDescription('');
                setLocation('');
                setPhoto(null);
                setPhotoName('');
              }}
              className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors"
            >
              File Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-2xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <h1 className="text-2xl font-bold text-slate-900 mb-1">File a Complaint</h1>
      <p className="text-slate-500 mb-8">Report a civic issue in your area</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3">Problem Category</label>
          <div className="grid grid-cols-3 gap-3">
            {complaintCategories.map((cat) => {
              const Icon = iconMap[cat.icon] || HelpCircle;
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-xs font-medium text-center leading-tight">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Specific Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
            placeholder="e.g., Near City Hospital, Ward 3"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all resize-none"
            placeholder="Describe the problem in detail..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Photo Evidence (Optional)</label>
          {photo ? (
            <div className="relative inline-block">
              <img src={photo} alt="Complaint" className="w-48 h-48 object-cover rounded-xl border border-slate-200" />
              <button
                type="button"
                onClick={removePhoto}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <p className="mt-2 text-xs text-slate-500">{photoName}</p>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/50 transition-all"
            >
              <div className="flex gap-3 mb-2">
                <Camera className="w-8 h-8 text-slate-400" />
                <Upload className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-sm text-slate-500">Click to take a photo or upload</p>
              <p className="text-xs text-slate-400 mt-1">JPG, PNG up to 5MB</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoCapture}
            className="hidden"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !category || !description}
          className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25"
        >
          {submitting ? 'Submitting...' : 'Submit Complaint'}
          {!submitting && <Send className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
}
