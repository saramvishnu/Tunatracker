# HOD API Examples

All routes below require an `Authorization: Bearer <JWT_TOKEN>` header where the token belongs to a user with the `hod` role.

---

### 1. Create Student
**POST** `/api/hod/students`
```json
{
  "name": "Jane Doe",
  "email": "jane@student.com",
  "password": "password123",
  "batchId": "65e8a...01" 
}
```

### 2. Create Batch
**POST** `/api/hod/batches`
```json
{
  "batchName": "2024-CS-A"
}
```

### 3. Assign Student to Batch
**POST** `/api/hod/batches/add-student`
```json
{
  "studentId": "65e8b...02",
  "batchId": "65e8a...01"
}
```

### 4. View Project Proposals
**GET** `/api/hod/proposals`
*Returns all proposals for batches created by this HOD.*

### 5. Accept or Reject Proposal
**PATCH** `/api/hod/proposals/:proposalId`
```json
{
  "status": "accepted" 
}
```
*(Status can be 'accepted' or 'rejected')*

### 6. View Batch Tasks
**GET** `/api/hod/batches/:batchId/tasks`
*Returns all tasks assigned to students in a specific batch.*

### 7. Monitor Batch Progress
**GET** `/api/hod/batches/:batchId/stats`
*Returns aggregate progress and task details.*

---

## Student API Examples

All routes below require an `Authorization: Bearer <JWT_TOKEN>` header where the token belongs to a user with the `student` role.

### 1. View Batch Members
**GET** `/api/student/batch-members`

### 2. Submit Project Proposal
**POST** `/api/student/proposals`
```json
{
  "title": "Smart Irrigation System",
  "description": "An IoT based irrigation system using Arduino and sensors."
}
```

### 3. Create Task
**POST** `/api/student/tasks`
*Note: Only works if the batch has an 'accepted' proposal.*
```json
{
  "title": "Circuit Design",
  "description": "Design the main circuit for the irrigation system.",
  "assignedStudentId": "65e8b...02"
}
```

### 4. Assign Task
**PATCH** `/api/student/tasks/assign`
```json
{
  "taskId": "65e8c...03",
  "assignedStudentId": "65e8b...02"
}
```

### 5. Update Task Progress
**PATCH** `/api/student/tasks/progress`
*Note: Only the assigned student can update their own task.*
```json
{
  "taskId": "65e8c...03",
  "progressPercentage": 50,
  "status": "in-progress"
}
```
