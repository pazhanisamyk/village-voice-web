import api from './axios';

// Auth
export const login = async (data: any) => {
    const res = await api.post('/auth/login', data);
    return res.data;
};
export const signUp = async (data: any) => {
    const res = await api.post('/auth/register', data);
    return res.data;
};
export const sendOtp = async (data: any) => {
    const res = await api.post('/send/otp', data);
    return res.data;
};
export const verifyOtp = async (data: any) => {
    const res = await api.post('/verify/otp', data);
    return res.data;
};
export const forgotPassword = async (data: any) => {
    const res = await api.post('/forgot/password', data);
    return res.data;
};
export const logout = async () => {
    const res = await api.get('/auth/logout');
    return res.data;
};

// Profile
export const viewProfile = async () => {
    const res = await api.get('/profile/view');
    return res.data; // Returns { message, data: user }
};
export const updateProfile = async (data: any) => {
    const res = await api.post('/profile/update', data);
    return res.data;
};
export const updateProfileImage = async (data: FormData) => {
    const res = await api.post('/profile/update/image', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
};
export const changePassword = async (data: any) => {
    const res = await api.post('/profile/changePassword', data);
    return res.data;
};
export const changeTheme = async (data: any) => {
    const res = await api.post('/profile/changeTheme', data);
    return res.data;
};
export const changeLanguage = async (data: any) => {
    const res = await api.post('/profile/changeLanguage', data);
    return res.data;
};
export const reportProblem = async () => {
    const res = await api.get('/reportProblem');
    return res.data;
};
export const getHelp = async () => {
    const res = await api.get('/help');
    return res.data;
};
export const getPolicies = async () => {
    const res = await api.get('/policies');
    return res.data;
};

// Complaint Box (Admin)
export const createComplaintBox = async (data: FormData) => {
    const res = await api.post('/create/complaintbox', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
};
export const updateComplaintBox = async (data: FormData) => {
    const res = await api.put('/update/complaintbox', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
};
export const getAllComplaintBox = async () => {
    const res = await api.get('/getAll/complaintbox');
    return res.data;
};

// Complaints (User)
export const createUserComplaint = async (data: FormData) => {
    const res = await api.post('/create-user/complaint', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
};
export const getAllUserComplaint = async () => {
    const res = await api.get('/getAll-user/complaint');
    return res.data;
};
// Gets ALL complaints for the logged in user
export const getUserComplaints = async () => {
    const res = await api.get('/getSingle-user/complaint');
    return res.data;
};
// Gets ONE complaint by ID
export const getSingleComplaint = async (id: string) => {
    const res = await api.get(`/getSingle-complaint/${id}`);
    return res.data;
};

export const updateComplaintStatus = async (data: any) => {
    const res = await api.put('/update-user/complaint', data);
    return res.data;
};

export const deleteComplaint = async (id: string) => {
    const res = await api.delete(`/remove-user/complaint/${id}`);
    return res.data;
};

// Events
export const getAllEvents = async (query = '') => {
    const res = await api.get(`/event/getAll-event${query}`);
    return res.data.data; // Backend returns { success, data: events }
};
export const createEvent = async (data: any) => {
    const res = await api.post('/event/add-event', data);
    return res.data;
};
export const deleteEvent = async (id: string) => {
    const res = await api.delete(`/event/delete-event/${id}`);
    return res.data;
};
