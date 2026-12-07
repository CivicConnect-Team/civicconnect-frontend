// ❌ Removed TypeScript-only type imports
// import { Issue, Notification, IssueStatus } from '@/types/issue';

export const mockIssues = [
  {
    id: 'ISS-2024-001',
    type: 'pothole',
    description: 'Large pothole near main market entrance causing traffic issues',
    images: ['/placeholder.svg'],
    location: {
      lat: 28.6139,
      lng: 77.2090,
      address: 'Main Market Road, Sector 15, New Delhi'
    },
    status: 'in_progress',
    priority: 'high',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-12'),
    timeline: [
      {
        id: '1',
        status: 'submitted',
        timestamp: new Date('2024-01-10T10:30:00'),
        message: 'Issue reported successfully'
      },
      {
        id: '2',
        status: 'viewed',
        timestamp: new Date('2024-01-11T09:15:00'),
        message: 'Reviewed by Roads Department',
        departmentRemarks: 'Assigned to maintenance team'
      },
      {
        id: '3',
        status: 'in_progress',
        timestamp: new Date('2024-01-12T14:00:00'),
        message: 'Work started on site',
        departmentRemarks: 'Expected completion in 2 days'
      }
    ],
    aiConfidence: 0.92,
    department: 'Roads & Infrastructure',
    expectedResolutionDays: 5,
    userId: 'user-001'
  },
  {
    id: 'ISS-2024-002',
    type: 'water_leakage',
    description: 'Water pipe burst near residential colony',
    images: ['/placeholder.svg'],
    location: {
      lat: 28.6200,
      lng: 77.2150,
      address: 'Block C, Green Park, New Delhi'
    },
    status: 'resolved',
    priority: 'critical',
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date('2024-01-09'),
    timeline: [
      {
        id: '1',
        status: 'submitted',
        timestamp: new Date('2024-01-08T08:00:00'),
        message: 'Emergency issue reported'
      },
      {
        id: '2',
        status: 'viewed',
        timestamp: new Date('2024-01-08T08:30:00'),
        message: 'Escalated to Water Department'
      },
      {
        id: '3',
        status: 'in_progress',
        timestamp: new Date('2024-01-08T10:00:00'),
        message: 'Emergency team dispatched'
      },
      {
        id: '4',
        status: 'resolved',
        timestamp: new Date('2024-01-09T16:00:00'),
        message: 'Pipe repaired and water supply restored',
        departmentRemarks: 'New pipe installed, tested for leaks'
      }
    ],
    aiConfidence: 0.88,
    department: 'Water Supply',
    expectedResolutionDays: 1,
    resolvedImage: '/placeholder.svg',
    userId: 'user-001'
  },
  {
    id: 'ISS-2024-003',
    type: 'garbage',
    description: 'Garbage not collected for 3 days',
    images: ['/placeholder.svg'],
    location: {
      lat: 28.6050,
      lng: 77.2000,
      address: 'Street 5, Lajpat Nagar, New Delhi'
    },
    status: 'viewed',
    priority: 'medium',
    createdAt: new Date('2024-01-13'),
    updatedAt: new Date('2024-01-13'),
    timeline: [
      {
        id: '1',
        status: 'submitted',
        timestamp: new Date('2024-01-13T07:30:00'),
        message: 'Issue reported successfully'
      },
      {
        id: '2',
        status: 'viewed',
        timestamp: new Date('2024-01-13T11:00:00'),
        message: 'Assigned to Sanitation Department',
        departmentRemarks: 'Collection scheduled for tomorrow morning'
      }
    ],
    aiConfidence: 0.95,
    department: 'Sanitation',
    expectedResolutionDays: 2,
    userId: 'user-001'
  },
  {
    id: 'ISS-2024-004',
    type: 'streetlight',
    description: 'Multiple streetlights not working in the area',
    images: ['/placeholder.svg'],
    location: {
      lat: 28.6180,
      lng: 77.2080,
      address: 'Park Avenue, Hauz Khas, New Delhi'
    },
    status: 'submitted',
    priority: 'medium',
    createdAt: new Date('2024-01-14'),
    updatedAt: new Date('2024-01-14'),
    timeline: [
      {
        id: '1',
        status: 'submitted',
        timestamp: new Date('2024-01-14T19:00:00'),
        message: 'Issue reported successfully'
      }
    ],
    aiConfidence: 0.78,
    department: 'Electricity Board',
    expectedResolutionDays: 3,
    userId: 'user-002'
  },
  {
    id: 'ISS-2024-005',
    type: 'sewage',
    description: 'Sewage overflow on main road',
    images: ['/placeholder.svg'],
    location: {
      lat: 28.6100,
      lng: 77.2200,
      address: 'MG Road, Connaught Place, New Delhi'
    },
    status: 'in_progress',
    priority: 'critical',
    createdAt: new Date('2024-01-12'),
    updatedAt: new Date('2024-01-14'),
    timeline: [
      {
        id: '1',
        status: 'submitted',
        timestamp: new Date('2024-01-12T06:00:00'),
        message: 'Critical issue reported'
      },
      {
        id: '2',
        status: 'viewed',
        timestamp: new Date('2024-01-12T07:00:00'),
        message: 'Escalated to Sewage Department'
      },
      {
        id: '3',
        status: 'in_progress',
        timestamp: new Date('2024-01-13T09:00:00'),
        message: 'Cleaning crew on site',
        departmentRemarks: 'Major blockage found, requires heavy equipment'
      }
    ],
    aiConfidence: 0.85,
    department: 'Sewage & Drainage',
    expectedResolutionDays: 4,
    userId: 'user-001'
  }
];

export const mockNotifications = [
  {
    id: 'notif-001',
    issueId: 'ISS-2024-001',
    title: 'Work Started',
    message: 'Work has begun on the pothole repair at Main Market Road',
    timestamp: new Date('2024-01-12T14:00:00'),
    read: false,
    status: 'in_progress'
  },
  {
    id: 'notif-002',
    issueId: 'ISS-2024-002',
    title: 'Issue Resolved',
    message: 'Water leakage at Green Park has been fixed',
    timestamp: new Date('2024-01-09T16:00:00'),
    read: false,
    status: 'resolved'
  },
  {
    id: 'notif-003',
    issueId: 'ISS-2024-003',
    title: 'Department Assigned',
    message: 'Your garbage complaint has been assigned to Sanitation Dept',
    timestamp: new Date('2024-01-13T11:00:00'),
    read: true,
    status: 'viewed'
  },
  {
    id: 'notif-004',
    issueId: 'ISS-2024-005',
    title: 'Work in Progress',
    message: 'Sewage cleaning work is underway at MG Road',
    timestamp: new Date('2024-01-13T09:00:00'),
    read: true,
    status: 'in_progress'
  }
];

export const userStats = {
  totalReported: 5,
  resolved: 1,
  inProgress: 2,
  areaStats: {
    totalInArea: 127,
    resolvedInArea: 89,
    inProgressInArea: 24
  }
};

export const currentUser = {
  id: 'user-001',
  name: 'Rajesh Kumar',
  phone: '+91 98765 43210',
  area: 'South Delhi',
  complaintsCount: 5
};
