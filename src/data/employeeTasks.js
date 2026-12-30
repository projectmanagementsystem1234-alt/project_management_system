function dateInDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export const initialEmployeeTasks = [
  {
    id: "MF-204",
    title: "Finalize onboarding flow",
    project: "Customer Portal Refresh",
    projectCode: "CPR-24",
    description:
      "Review the employee onboarding screens, verify validation states, and prepare the final handoff for QA.",
    status: "In progress",
    priority: "High",
    dueDate: dateInDays(1),
    comments: [
      {
        id: "comment-1",
        author: "Nina Patel",
        text: "Please include the mobile layout in your final review.",
        createdAt: new Date().toISOString(),
      },
    ],
    history: [
      {
        id: "history-1",
        from: "To do",
        to: "In progress",
        createdAt: new Date().toISOString(),
      },
    ],
    attachments: [],
  },
  {
    id: "MF-198",
    title: "Update API error states",
    project: "Customer Portal Refresh",
    projectCode: "CPR-24",
    description:
      "Add clear inline messaging for common API failures and confirm that retry actions are keyboard accessible.",
    status: "To do",
    priority: "Medium",
    dueDate: dateInDays(3),
    comments: [],
    history: [],
    attachments: [],
  },
  {
    id: "MF-221",
    title: "Prepare sprint demo notes",
    project: "Mobile App 2.0",
    projectCode: "MOB-08",
    description:
      "Summarize the completed sprint work, note known limitations, and add links to the demo build.",
    status: "Review",
    priority: "Low",
    dueDate: dateInDays(5),
    comments: [],
    history: [],
    attachments: [],
  },
  {
    id: "MF-183",
    title: "Audit accessibility labels",
    project: "Mobile App 2.0",
    projectCode: "MOB-08",
    description:
      "Check screen-reader labels and focus order on the settings and profile pages.",
    status: "Done",
    priority: "Medium",
    dueDate: dateInDays(-2),
    comments: [],
    history: [
      {
        id: "history-2",
        from: "In progress",
        to: "Done",
        createdAt: new Date().toISOString(),
      },
    ],
    attachments: [],
  },
];

export const taskStatuses = ["To do", "In progress", "Review", "Done"];
