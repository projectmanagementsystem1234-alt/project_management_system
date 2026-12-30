import React, { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { getAttachment, saveAttachment } from "../data/attachmentStore.js";
import { initialEmployeeTasks, taskStatuses } from "../data/employeeTasks.js";

const TASKS_KEY = "manageflow.employee.tasks";
const SESSION_KEY = "manageflow.employee.session";

function readTasks() {
  return JSON.parse(localStorage.getItem(TASKS_KEY) || "null") || initialEmployeeTasks;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function formatActivityDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function StatusBadge({ status }) {
  return <span className={`status-badge status-${status.toLowerCase().replaceAll(" ", "-")}`}>{status}</span>;
}

export default function EmployeeDashboard({ session }) {
  const [tasks, setTasks] = useState(readTasks);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [comment, setComment] = useState("");
  const [notice, setNotice] = useState("");
  const [attachmentUrls, setAttachmentUrls] = useState({});

  useEffect(() => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const selectedTask = tasks.find((task) => task.id === selectedTaskId);

  useEffect(() => {
    let cancelled = false;
    const urls = [];
    setAttachmentUrls({});

    async function loadAttachmentUrls() {
      try {
        const entries = [];
        for (const attachment of selectedTask?.attachments || []) {
          const saved = await getAttachment(attachment.id);
          if (!saved) throw new Error(`${attachment.name} could not be found.`);
          const url = URL.createObjectURL(saved.blob);
          urls.push(url);
          entries.push([attachment.id, url]);
        }
        if (!cancelled) setAttachmentUrls(Object.fromEntries(entries));
      } catch (error) {
        if (!cancelled) {
          setNotice(
            error instanceof Error
              ? `Unable to load attachment: ${error.message}`
              : "Unable to load attachment.",
          );
        }
      }
    }

    loadAttachmentUrls();
    return () => {
      cancelled = true;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedTask?.id, selectedTask?.attachments]);

  const activity = useMemo(
    () =>
      tasks
        .flatMap((task) => [
          ...task.history.map((item) => ({
            ...item,
            taskId: task.id,
            taskTitle: task.title,
            kind: "status",
          })),
          ...task.comments.map((item) => ({
            ...item,
            taskId: task.id,
            taskTitle: task.title,
            kind: "comment",
          })),
        ])
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [tasks],
  );
  const upcomingTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return tasks
      .filter(
        (task) =>
          task.status !== "Done" &&
          new Date(`${task.dueDate}T00:00:00`) >= today,
      )
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 4);
  }, [tasks]);

  function updateTask(taskId, update) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, ...update(task) } : task,
      ),
    );
  }

  function updateStatus(task, status) {
    if (task.status === status) return;
    updateTask(task.id, (currentTask) => ({
      status,
      history: [
        {
          id: crypto.randomUUID(),
          from: currentTask.status,
          to: status,
          createdAt: new Date().toISOString(),
        },
        ...currentTask.history,
      ],
    }));
    setNotice(`“${task.title}” moved to ${status}.`);
  }

  function addComment(event) {
    event.preventDefault();
    const text = comment.trim();
    if (!selectedTask || !text) return;
    updateTask(selectedTask.id, (task) => ({
      comments: [
        ...task.comments,
        {
          id: crypto.randomUUID(),
          author: session.name,
          text,
          createdAt: new Date().toISOString(),
        },
      ],
    }));
    setComment("");
    setNotice("Comment added.");
  }

  async function uploadAttachments(event) {
    const input = event.currentTarget;
    const files = Array.from(input.files || []);
    if (!selectedTask || files.length === 0) return;
    setNotice("");

    try {
      const newAttachments = [];
      for (const file of files) {
        const id = crypto.randomUUID();
        await saveAttachment(id, file);
        newAttachments.push({
          id,
          name: file.name,
          size: file.size,
          createdAt: new Date().toISOString(),
        });
      }
      updateTask(selectedTask.id, (task) => ({
        attachments: [...task.attachments, ...newAttachments],
      }));
      setNotice(
        `${newAttachments.length} attachment${newAttachments.length === 1 ? "" : "s"} added to this task.`,
      );
    } catch (error) {
      setNotice(
        error instanceof Error
          ? `Attachment upload failed: ${error.message}`
          : "Attachment upload failed.",
      );
    } finally {
      input.value = "";
    }
  }

  function signOut() {
    localStorage.removeItem(SESSION_KEY);
    window.location.assign("/login");
  }

  const doneCount = tasks.filter((task) => task.status === "Done").length;
  const inProgressCount = tasks.filter(
    (task) => task.status === "In progress",
  ).length;
  const projects = useMemo(
    () =>
      Object.values(
        tasks.reduce((groups, task) => {
          const project = groups[task.projectCode] || {
            code: task.projectCode,
            name: task.project,
            tasks: [],
          };
          project.tasks.push(task);
          groups[task.projectCode] = project;
          return groups;
        }, {}),
      ),
    [tasks],
  );

  return (
    <main className="employee-app">
      <Navbar session={session} />
      <Sidebar
        activeTab={activeTab}
        activityCount={activity.length}
        inProgressCount={inProgressCount}
        onSignOut={signOut}
        onTabChange={setActiveTab}
        upcomingDeadlineCount={upcomingTasks.length}
      />

      <div className={`employee-content page-${activeTab}`}>
        <section className="dashboard-welcome">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              {activeTab === "dashboard" ? "EMPLOYEE WORKSPACE" : `YOUR ${activeTab.toUpperCase()}`}
            </div>
            <h1>
              {activeTab === "dashboard"
                ? `Welcome back, ${session.name.split(" ")[0]}`
                : {
                    tasks: "My Tasks",
                    projects: "My Projects",
                    deadlines: "Upcoming Deadlines",
                    history: "Task History",
                  }[activeTab]}
            </h1>
            <p>
              {activeTab === "dashboard"
                ? "Here’s what’s happening with your work today."
                : {
                    tasks: "Review assignments and update your progress.",
                    projects: "Project details for work assigned to you.",
                    deadlines: "Keep an eye on your next task due dates.",
                    history: "A record of your task updates and comments.",
                  }[activeTab]}
            </p>
          </div>
          <div className="dashboard-date">
            <span>Today</span>
            <strong>
              {new Intl.DateTimeFormat("en", {
                weekday: "long",
                month: "long",
                day: "numeric",
              }).format(new Date())}
            </strong>
          </div>
        </section>

        {activeTab === "dashboard" && (
          <section aria-label="Task summary" className="summary-grid">
            <article className="summary-card">
              <span className="summary-icon summary-icon-blue">▤</span>
              <div>
                <span>Assigned tasks</span>
                <strong>{tasks.length}</strong>
              </div>
            </article>
            <article className="summary-card">
              <span className="summary-icon summary-icon-purple">◷</span>
              <div>
                <span>In progress</span>
                <strong>{inProgressCount}</strong>
              </div>
            </article>
            <article className="summary-card">
              <span className="summary-icon summary-icon-green">✓</span>
              <div>
                <span>Completed</span>
                <strong>{doneCount}</strong>
              </div>
            </article>
            <article className="summary-card">
              <span className="summary-icon summary-icon-orange">◷</span>
              <div>
                <span>Upcoming deadlines</span>
                <strong>{upcomingTasks.length}</strong>
              </div>
            </article>
          </section>
        )}

        {activeTab === "dashboard" && (
          <>
            <section aria-label="Quick actions" className="dashboard-panel dashboard-quick-actions">
              <h2>Quick Actions</h2>
              <div className="quick-action-grid">
                <button onClick={() => setActiveTab("tasks")} type="button">
                  <span aria-hidden="true">☷</span> My Tasks
                </button>
                <button onClick={() => setActiveTab("projects")} type="button">
                  <span aria-hidden="true">▣</span> My Projects
                </button>
                <button onClick={() => setActiveTab("deadlines")} type="button">
                  <span aria-hidden="true">◷</span> Check Deadlines
                </button>
                <button onClick={() => setActiveTab("history")} type="button">
                  <span aria-hidden="true">↻</span> Task History
                </button>
              </div>
            </section>

            <section aria-label="Project progress" className="dashboard-panel dashboard-project-progress">
              <h2>Project Progress</h2>
              {projects.map((project) => {
                const progress = project.tasks.length
                  ? Math.round(
                      (project.tasks.filter((task) => task.status === "Done").length /
                        project.tasks.length) *
                        100,
                    )
                  : 0;
                return (
                  <div className="dashboard-project-row" key={project.code}>
                    <button onClick={() => setActiveTab("projects")} type="button">
                      {project.name}
                    </button>
                    <span>{project.tasks.length} tasks</span>
                    <strong>{progress}%</strong>
                    <div
                      aria-label={`${project.name}: ${progress}% complete`}
                      aria-valuemax={100}
                      aria-valuemin={0}
                      aria-valuenow={progress}
                      className="project-progress-track"
                      role="progressbar"
                    >
                      <span style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}

        {notice && (
          <p className="dashboard-notice" role="status">
            {notice}
            <button aria-label="Dismiss message" onClick={() => setNotice("")} type="button">
              ×
            </button>
          </p>
        )}

        {activeTab === "dashboard" || activeTab === "tasks" ? (
          <div className="dashboard-grid">
            <section aria-label="Assigned tasks" className="dashboard-panel task-list-panel">
              <div className="panel-heading">
                <div>
                  <h2>{activeTab === "dashboard" ? "Assigned to me" : "My Tasks"}</h2>
                  <p>
                    {activeTab === "dashboard"
                      ? "Your current work across projects"
                      : "Select a task to view details and add an update"}
                  </p>
                </div>
                <span className="panel-total">{tasks.length} tasks</span>
              </div>
              <div className="task-list">
                {tasks.map((task) => (
                  <button
                    aria-pressed={selectedTaskId === task.id}
                    className={`task-row ${selectedTaskId === task.id ? "selected" : ""}`}
                    key={task.id}
                    onClick={() => {
                      setSelectedTaskId(task.id);
                      setNotice("");
                    }}
                    type="button"
                  >
                    <span className="task-row-main">
                      <span className="task-project">{task.project}</span>
                      <strong>{task.title}</strong>
                      <span className="task-id">{task.id} · Due {formatDate(task.dueDate)}</span>
                    </span>
                    <span className="task-row-meta">
                      <StatusBadge status={task.status} />
                      <span className={`priority priority-${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <aside className="dashboard-sidebar">
              <section aria-label="Upcoming deadlines" className="dashboard-panel deadlines-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Coming up</h2>
                    <p>Your next deadlines</p>
                  </div>
                  <span className="calendar-mark" aria-hidden="true">▦</span>
                </div>
                {upcomingTasks.length === 0 ? (
                  <p className="empty-message">No upcoming deadlines. You’re all caught up.</p>
                ) : (
                  <ul className="deadline-list">
                    {upcomingTasks.map((task) => (
                      <li key={task.id}>
                        <span className="deadline-date">
                          <strong>{new Date(`${task.dueDate}T00:00:00`).getDate()}</strong>
                          <span>
                            {new Intl.DateTimeFormat("en", { month: "short" }).format(
                              new Date(`${task.dueDate}T00:00:00`),
                            )}
                          </span>
                        </span>
                        <button
                          className="deadline-task"
                          onClick={() => setSelectedTaskId(task.id)}
                          type="button"
                        >
                          <strong>{task.title}</strong>
                          <span>{task.project}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="workspace-note">
                <span aria-hidden="true">✦</span>
                <div>
                  <strong>Stay in sync</strong>
                  <p>Task updates and comments are saved in this browser.</p>
                </div>
              </section>
            </aside>

            {selectedTask && (
              <section aria-label="Selected task details" className="dashboard-panel task-detail-panel">
                <div className="task-detail-top">
                  <div>
                    <span className="task-project">{selectedTask.project} · {selectedTask.id}</span>
                    <h2>{selectedTask.title}</h2>
                  </div>
                  <label className="status-control">
                    <span>Update status</span>
                    <select
                      aria-label="Update task status"
                      onChange={(event) => updateStatus(selectedTask, event.target.value)}
                      value={selectedTask.status}
                    >
                      {taskStatuses.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="detail-meta">
                  <span><strong>Due</strong> {formatDate(selectedTask.dueDate)}</span>
                  <span><strong>Priority</strong> {selectedTask.priority}</span>
                  <StatusBadge status={selectedTask.status} />
                </div>

                <p className="task-description">{selectedTask.description}</p>

                <section className="project-details">
                  <div className="project-details-heading">
                    <span aria-hidden="true">▧</span>
                    <div>
                      <span>PROJECT DETAILS</span>
                      <strong>{selectedTask.project}</strong>
                    </div>
                    <span className="project-code">{selectedTask.projectCode}</span>
                  </div>
                  <p>Assigned work and updates for the {selectedTask.project} project.</p>
                </section>

                <section className="task-subsection">
                  <div className="subsection-heading">
                    <h3>Comments</h3>
                    <span>{selectedTask.comments.length}</span>
                  </div>
                  {selectedTask.comments.length === 0 ? (
                    <p className="empty-message">No comments yet. Add the first update.</p>
                  ) : (
                    <ul className="comment-list">
                      {selectedTask.comments.map((item) => (
                        <li key={item.id}>
                          <span aria-hidden="true" className="comment-avatar">
                            {item.author.slice(0, 1).toUpperCase()}
                          </span>
                          <div>
                            <div className="comment-author">
                              <strong>{item.author}</strong>
                              <time dateTime={item.createdAt}>{formatActivityDate(item.createdAt)}</time>
                            </div>
                            <p>{item.text}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                  <form className="comment-form" onSubmit={addComment}>
                    <label className="visually-hidden" htmlFor="taskComment">Add a comment</label>
                    <input
                      id="taskComment"
                      onChange={(event) => setComment(event.target.value)}
                      placeholder="Write an update..."
                      value={comment}
                    />
                    <button disabled={!comment.trim()} type="submit">Post</button>
                  </form>
                </section>

                <section className="task-subsection attachment-section">
                  <div className="subsection-heading">
                    <h3>Work attachments</h3>
                    <span>{selectedTask.attachments.length}</span>
                  </div>
                  <label className="attachment-picker">
                    <input
                      multiple
                      onChange={uploadAttachments}
                      type="file"
                    />
                    <span aria-hidden="true">＋</span>
                    <strong>Add files</strong>
                    <span>Choose work files from your device</span>
                  </label>
                  {selectedTask.attachments.length > 0 && (
                    <ul className="attachment-list">
                      {selectedTask.attachments.map((attachment) => (
                        <li key={attachment.id}>
                          <span aria-hidden="true">▤</span>
                          <strong>{attachment.name}</strong>
                          {attachmentUrls[attachment.id] ? (
                            <a
                              download={attachment.name}
                              href={attachmentUrls[attachment.id]}
                            >
                              Download
                            </a>
                          ) : (
                            <span className="attachment-loading">Loading…</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </section>
            )}
          </div>
        ) : activeTab === "projects" ? (
          <section aria-label="My projects" className="project-grid">
            {projects.map((project) => {
              const completed = project.tasks.filter(
                (task) => task.status === "Done",
              ).length;
              const progress = Math.round(
                (completed / project.tasks.length) * 100,
              );
              return (
                <article className="dashboard-panel project-card" key={project.code}>
                  <div className="project-card-heading">
                    <span aria-hidden="true" className="project-card-icon">▣</span>
                    <span className="project-code">{project.code}</span>
                  </div>
                  <h2>{project.name}</h2>
                  <p>{project.tasks.length} assigned tasks</p>
                  <div className="project-progress-label">
                    <span>Task completion</span>
                    <strong>{progress}%</strong>
                  </div>
                  <div
                    aria-label={`${progress}% complete`}
                    className="project-progress-track"
                    role="img"
                  >
                    <span style={{ width: `${progress}%` }} />
                  </div>
                  <ul className="project-task-links">
                    {project.tasks.map((task) => (
                      <li key={task.id}>
                        <button
                          onClick={() => {
                            setSelectedTaskId(task.id);
                            setActiveTab("tasks");
                          }}
                          type="button"
                        >
                          <span>{task.title}</span>
                          <StatusBadge status={task.status} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </section>
        ) : activeTab === "deadlines" ? (
          <section aria-label="Upcoming deadlines" className="dashboard-panel deadline-page-panel">
            <div className="panel-heading">
              <div>
                <h2>Upcoming Deadlines</h2>
                <p>Open a task to review its details or update its status.</p>
              </div>
              <span className="panel-total">{upcomingTasks.length} upcoming</span>
            </div>
            {upcomingTasks.length === 0 ? (
              <p className="empty-message">No upcoming deadlines. You’re all caught up.</p>
            ) : (
              <ul className="deadline-list">
                {upcomingTasks.map((task) => (
                  <li key={task.id}>
                    <span className="deadline-date">
                      <strong>{new Date(`${task.dueDate}T00:00:00`).getDate()}</strong>
                      <span>
                        {new Intl.DateTimeFormat("en", { month: "short" }).format(
                          new Date(`${task.dueDate}T00:00:00`),
                        )}
                      </span>
                    </span>
                    <button
                      className="deadline-task"
                      onClick={() => {
                        setSelectedTaskId(task.id);
                        setActiveTab("tasks");
                      }}
                      type="button"
                    >
                      <strong>{task.title}</strong>
                      <span>{task.project} · {task.id}</span>
                    </button>
                    <StatusBadge status={task.status} />
                    <span className="deadline-full-date">{formatDate(task.dueDate)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <section aria-label="Task history" className="dashboard-panel history-panel">
            <div className="panel-heading">
              <div>
                <h2>Your task activity</h2>
                <p>Status updates and comments across your assignments</p>
              </div>
              <span className="panel-total">{activity.length} updates</span>
            </div>
            {activity.length === 0 ? (
              <p className="empty-message">Your task activity will appear here.</p>
            ) : (
              <ol className="history-list">
                {activity.map((item) => (
                  <li key={`${item.taskId}-${item.id}`}>
                    <span className={`history-marker ${item.kind}`} aria-hidden="true">
                      {item.kind === "status" ? "↻" : "“"}
                    </span>
                    <div className="history-content">
                      <strong>{item.kind === "status" ? `Status changed to ${item.to}` : "Comment added"}</strong>
                      <button
                        className="history-task-link"
                        onClick={() => {
                          setActiveTab("tasks");
                          setSelectedTaskId(item.taskId);
                        }}
                        type="button"
                      >
                        {item.taskTitle} · {item.taskId}
                      </button>
                      {item.kind === "status" ? (
                        <p>{item.from} <span aria-hidden="true">→</span> {item.to}</p>
                      ) : (
                        <p>{item.text}</p>
                      )}
                      <time dateTime={item.createdAt}>{formatActivityDate(item.createdAt)}</time>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        <footer className="employee-footer">
          <span>ManageFlow Employee Workspace</span>
          <span>Changes are stored on this device for this demo.</span>
        </footer>
      </div>
    </main>
  );
}
