import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import AdminDashboard from './pages/AdminDashboard';
import CreateHOD from './pages/Admin/CreateHOD';
import ManageHODs from './pages/Admin/ManageHODs';
import Reports from './pages/Admin/Reports';
import Notifications from './pages/Admin/Notifications';
import HODDashboard from './pages/HODDashboard';
import CreateStudent from './pages/HOD/CreateStudent';
import CreateBatch from './pages/HOD/CreateBatch';
import CreateGuide from './pages/HOD/CreateGuide';
import ViewBatches from './pages/HOD/ViewBatches';
import ViewStudents from './pages/HOD/ViewStudents';
import ViewProposals from './pages/HOD/ViewProposals';
import MonitorTasks from './pages/HOD/MonitorTasks';
import SendNotification from './pages/HOD/SendNotification';
import AssignMarks from './pages/HOD/AssignMarks';
import StudentDashboard from './pages/StudentDashboard';
import SubmitProposal from './pages/Student/SubmitProposal';
import BatchMembers from './pages/Student/BatchMembers';
import CreateTask from './pages/Student/CreateTask';
import UpdateProgress from './pages/Student/UpdateProgress';
import './styles/global.css';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/create-hod" element={<CreateHOD />} />
        <Route path="/admin/manage-hods" element={<ManageHODs />} />
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/admin/notifications" element={<Notifications />} />

        <Route path="/hod" element={<HODDashboard />} />
        <Route path="/hod/create-student" element={<CreateStudent />} />
        <Route path="/hod/create-guide" element={<CreateGuide />} />
        <Route path="/hod/create-batch" element={<CreateBatch />} />
        <Route path="/hod/view-batches" element={<ViewBatches />} />
        <Route path="/hod/view-students" element={<ViewStudents />} />
        <Route path="/hod/view-proposals" element={<ViewProposals />} />
        <Route path="/hod/monitor-tasks" element={<MonitorTasks />} />
        <Route path="/hod/send-notification" element={<SendNotification />} />
        <Route path="/hod/assign-marks" element={<AssignMarks />} />

        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/submit-proposal" element={<SubmitProposal />} />
        <Route path="/student/batch-members" element={<BatchMembers />} />
        <Route path="/student/create-task" element={<CreateTask />} />
        <Route path="/student/update-progress" element={<UpdateProgress />} />



        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
