export const districts: Record<string, string[]> = {
  'Almora': ['Almora', 'Ranikhet', 'Someshwar', 'Dwarahat', 'Jainti'],
  'Bageshwar': ['Bageshwar', 'Kanda', 'Kapkot', 'Garur', 'Baijnath'],
  'Chamoli': ['Gopeshwar', 'Joshimath', 'Chamoli', 'Karnaprayag', 'Nandprayag'],
  'Champawat': ['Champawat', 'Tanakpur', 'Lohaghat', 'Pati', 'Shyamlatal'],
  'Dehradun': ['Dehradun', 'Rishikesh', 'Mussoorie', 'Vikasnagar', 'Herbertpur', 'Doiwala'],
  'Haridwar': ['Haridwar', 'Roorkee', 'Laksar', 'Jhabrera', 'Manglaur', 'Bhagwanpur'],
  'Nainital': ['Nainital', 'Haldwani', 'Ramnagar', 'Rudrapur', 'Kashipur', 'Kaladhungi'],
  'Pauri Garhwal': ['Pauri', 'Srinagar', 'Devprayag', 'Lansdowne', 'Kotdwara', 'Pabau'],
  'Pithoragarh': ['Pithoragarh', 'Didihat', 'Dharchula', 'Munsiari', 'Champawat'],
  'Rudraprayag': ['Rudraprayag', 'Agastyamuni', 'Ukhimath', 'Jakholi', 'Augustmuni'],
  'Tehri Garhwal': ['New Tehri', 'Tehri', 'Pratapnagar', 'Narendra Nagar', 'Chamba'],
  'Udham Singh Nagar': ['Rudrapur', 'Kashipur', 'Bazpur', 'Kichha', 'Sitarganj', 'Jaspur'],
  'Uttarkashi': ['Uttarkashi', 'Barkot', 'Dunda', 'Purola', 'Chinyalisaur'],
};

export const districtNames = Object.keys(districts).sort();

export const complaintCategories = [
  { id: 'water', label: 'Water Supply', icon: 'Droplets' },
  { id: 'electricity', label: 'Electricity', icon: 'Zap' },
  { id: 'road', label: 'Road & Infrastructure', icon: 'Route' },
  { id: 'garbage', label: 'Garbage & Sanitation', icon: 'Trash2' },
  { id: 'drainage', label: 'Drainage & Sewage', icon: 'Waves' },
  { id: 'streetlight', label: 'Street Lights', icon: 'Lightbulb' },
  { id: 'public_transport', label: 'Public Transport', icon: 'Bus' },
  { id: 'encroachment', label: 'Encroachment', icon: 'AlertTriangle' },
  { id: 'other', label: 'Other', icon: 'HelpCircle' },
] as const;

export type ComplaintCategory = typeof complaintCategories[number]['id'];

export const complaintStatuses = [
  { id: 'pending', label: 'Pending Verification', color: '#f59e0b' },
  { id: 'initiated', label: 'Initiated', color: '#3b82f6' },
  { id: 'in_progress', label: 'In Progress', color: '#8b5cf6' },
  { id: 'resolved', label: 'Resolved', color: '#10b981' },
  { id: 'unsolved', label: 'Unsolved', color: '#ef4444' },
] as const;

export type ComplaintStatus = typeof complaintStatuses[number]['id'];
