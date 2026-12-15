/* Agile Scrum PMS - Frontend Application */
(function () {
	'use strict';

	const root = document.getElementById('aspms-root');
	if (!root || typeof ASPMS_CONFIG === 'undefined') {
		return;
	}

	const state = {
		tab: 'overview',
		projects: [],
		selectedProjectId: null,
		sprints: [],
		tasks: [],
		users: [],
		analytics: null,
		filters: {
			search: '',
			type: 'all',
			priority: 'all',
			assignee: 'all',
		},
		draggedTaskId: null,
	};

	const LABELS = {
		type: { story: 'Story', task: 'Task', bug: 'Bug', epic: 'Epic' },
		priority: { critical: 'Khẩn cấp', high: 'Cao', medium: 'Trung bình', low: 'Thấp' },
		status: {
			backlog: 'Backlog',
			todo: 'Cần làm',
			in_progress: 'Đang làm',
			in_review: 'Đang Review',
			done: 'Hoàn thành',
		},
		sprintStatus: { active: 'Đang chạy', planning: 'Lập kế hoạch', completed: 'Đã hoàn thành' },
	};

	// --- API Helper ---
	async function api(path, options = {}) {
		const res = await fetch(ASPMS_CONFIG.restUrl + path, {
			method: options.method || 'GET',
			headers: {
				'Content-Type': 'application/json',
				'X-WP-Nonce': ASPMS_CONFIG.nonce,
			},
			body: options.body ? JSON.stringify(options.body) : undefined,
		});
		const data = await res.json().catch(() => ({}));
		if (!res.ok) {
			throw new Error(data.message || 'Có lỗi xảy ra khi kết nối máy chủ.');
		}
		return data;
	}

	function toast(msg) {
		const el = document.createElement('div');
		el.className = 'aspms-toast';
		el.textContent = msg;
		document.body.appendChild(el);
		setTimeout(() => el.remove(), 2600);
	}

	function esc(str) {
		return String(str ?? '')
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;');
	}

	function getUser(id) {
		return state.users.find((u) => Number(u.id) === Number(id)) || null;
	}

	function getSelectedProject() {
		return state.projects.find((p) => Number(p.id) === Number(state.selectedProjectId)) || null;
	}

	// --- Data Loading ---
	async function loadInitial() {
		try {
			const [projects, users] = await Promise.all([api('/projects'), api('/users')]);
			state.projects = projects;
			state.users = users;
			if (!state.selectedProjectId && projects.length > 0) {
				state.selectedProjectId = Number(projects[0].id);
			}
			await loadProjectData();
			render();
		} catch (err) {
			root.innerHTML = `<div class="aspms-empty">Lỗi tải dữ liệu: ${esc(err.message)}</div>`;
		}
	}

	async function loadProjectData() {
		if (!state.selectedProjectId) {
			state.sprints = [];
			state.tasks = [];
			state.analytics = null;
			return;
		}
		const pid = state.selectedProjectId;
		const [sprints, tasks, analytics] = await Promise.all([
			api(`/sprints?project_id=${pid}`),
			api(`/tasks?project_id=${pid}`),
			api(`/projects/${pid}/analytics`),
		]);
		state.sprints = sprints;
		state.tasks = tasks;
		state.analytics = analytics;
	}

	async function refreshAll() {
		state.projects = await api('/projects');
		await loadProjectData();
		render();
	}

	// --- Render Shell ---
	function render() {
		const project = getSelectedProject();
		root.innerHTML = `
			<div class="aspms-topbar">
				<div class="aspms-brand">
					<div class="aspms-logo">AS</div>
					<div>
						<div class="aspms-brand-title">Agile Scrum PMS</div>
						<div class="aspms-brand-sub">${project ? `[${esc(project.project_key)}] ${esc(project.name)}` : 'Chưa có dự án'}</div>
					</div>
				</div>
				<div class="aspms-topbar-actions">
					<select id="aspms-project-select" class="aspms-select" title="Chọn dự án">
						${state.projects.map((p) => `<option value="${p.id}" ${Number(p.id) === Number(state.selectedProjectId) ? 'selected' : ''}>[${esc(p.project_key)}] ${esc(p.name)}</option>`).join('')}
					</select>
					<button class="aspms-btn" id="aspms-btn-new-project">+ Dự án</button>
					${project ? '<button class="aspms-btn aspms-btn-primary" id="aspms-btn-new-task">+ Tạo Task / Story</button>' : ''}
				</div>
			</div>
			<div class="aspms-nav">
				<button class="aspms-tab ${state.tab === 'overview' ? 'active' : ''}" data-tab="overview">Theo dõi tiến độ</button>
				<button class="aspms-tab ${state.tab === 'kanban' ? 'active' : ''}" data-tab="kanban">Kanban Board</button>
				<button class="aspms-tab ${state.tab === 'planning' ? 'active' : ''}" data-tab="planning">Sprint Planning</button>
				<button class="aspms-tab ${state.tab === 'backlog' ? 'active' : ''}" data-tab="backlog">Product Backlog</button>
				<button class="aspms-tab ${state.tab === 'projects' ? 'active' : ''}" data-tab="projects">Quản lý Dự án (${state.projects.length})</button>
			</div>
			<div class="aspms-main" id="aspms-main-content"></div>
		`;

		bindShellEvents();
		renderTab();
	}

	function bindShellEvents() {
		const projSelect = document.getElementById('aspms-project-select');
		if (projSelect) {
			projSelect.addEventListener('change', async (e) => {
				state.selectedProjectId = Number(e.target.value);
				await loadProjectData();
				render();
			});
		}
		document.getElementById('aspms-btn-new-project').addEventListener('click', () => openProjectModal());
		const newTaskBtn = document.getElementById('aspms-btn-new-task');
		if (newTaskBtn) {
			newTaskBtn.addEventListener('click', () => openTaskModal());
		}
		root.querySelectorAll('.aspms-tab').forEach((btn) => {
			btn.addEventListener('click', () => {
				state.tab = btn.dataset.tab;
				render();
			});
		});
	}

	function renderTab() {
		const main = document.getElementById('aspms-main-content');
		if (!main) return;

		if (state.tab === 'projects') {
			main.innerHTML = renderProjectsTab();
			bindProjectsEvents();
			return;
		}
		if (!getSelectedProject()) {
			main.innerHTML = `<div class="aspms-empty">Hãy tạo dự án đầu tiên để bắt đầu quản lý theo Agile/Scrum.</div>`;
			return;
		}

		if (state.tab === 'overview') {
			main.innerHTML = renderOverviewTab();
		} else if (state.tab === 'kanban') {
			main.innerHTML = renderKanbanTab();
			bindKanbanEvents();
		} else if (state.tab === 'planning') {
			main.innerHTML = renderPlanningTab();
			bindPlanningEvents();
		} else if (state.tab === 'backlog') {
			main.innerHTML = renderBacklogTab();
			bindBacklogEvents();
		}
	}

	// --- 1. OVERVIEW & PROGRESS TRACKING ---
	function renderOverviewTab() {
		const a = state.analytics;
		if (!a) return '<div class="aspms-empty">Chưa có dữ liệu thống kê.</div>';

		const pctTasks = a.total_tasks ? Math.round((a.done_tasks / a.total_tasks) * 100) : 0;
		const pctPoints = a.total_points ? Math.round((a.done_points / a.total_points) * 100) : 0;
		const activeSp = a.active_sprint;

		return `
			<div class="aspms-grid-4">
				<div class="aspms-card">
					<div class="aspms-kpi-label">Tổng tiến độ (Story Points)</div>
					<div class="aspms-kpi-value">${pctPoints}%</div>
					<div class="aspms-kpi-sub">${a.done_points} / ${a.total_points} điểm hoàn thành</div>
					<div class="aspms-progress-track" style="margin-top:10px">
						<div class="aspms-progress-fill success" style="width:${pctPoints}%"></div>
					</div>
				</div>
				<div class="aspms-card">
					<div class="aspms-kpi-label">Công việc hoàn thành</div>
					<div class="aspms-kpi-value">${a.done_tasks} / ${a.total_tasks}</div>
					<div class="aspms-kpi-sub">${pctTasks}% tổng số task đã Done</div>
					<div class="aspms-progress-track" style="margin-top:10px">
						<div class="aspms-progress-fill" style="width:${pctTasks}%"></div>
					</div>
				</div>
				<div class="aspms-card">
					<div class="aspms-kpi-label">Sprint đang chạy</div>
					<div class="aspms-kpi-value" style="font-size:18px;margin-top:4px">${activeSp ? esc(activeSp.name) : 'Chưa có'}</div>
					<div class="aspms-kpi-sub">${activeSp ? `${esc(activeSp.start_date || '')} → ${esc(activeSp.end_date || '')}` : 'Vào Sprint Planning để bắt đầu'}</div>
				</div>
				<div class="aspms-card">
					<div class="aspms-kpi-label">Thành viên tham gia</div>
					<div class="aspms-kpi-value">${a.workload.filter((w) => w.user_id > 0).length}</div>
					<div class="aspms-kpi-sub">${state.sprints.length} Sprint đã tạo</div>
				</div>
			</div>

			<div class="aspms-grid-2">
				<div class="aspms-card">
					<div class="aspms-card-title">
						<span>Burndown Chart (Sprint hiện tại)</span>
						<span style="font-size:12px;color:var(--aspms-muted)">Ideal vs Actual</span>
					</div>
					<div class="aspms-chart-wrap">${renderBurndownSVG(a.burndown)}</div>
				</div>
				<div class="aspms-card">
					<div class="aspms-card-title">
						<span>Velocity qua các Sprint</span>
						<span style="font-size:12px;color:var(--aspms-muted)">Story Points</span>
					</div>
					${renderVelocityBars(a.velocity)}
				</div>
			</div>

			<div class="aspms-grid-2">
				<div class="aspms-card">
					<div class="aspms-card-title">Phân bổ công việc theo thành viên</div>
					${renderWorkloadList(a.workload)}
				</div>
				<div class="aspms-card">
					<div class="aspms-card-title">Hoạt động gần đây</div>
					${
						a.logs.length
							? a.logs
									.map(
										(l) => `<div style="padding:7px 0;border-bottom:1px solid var(--aspms-border);font-size:12.5px">
											<strong>${esc(getUser(l.user_id)?.name || 'Hệ thống')}</strong>: ${esc(l.details)}
											<div style="font-size:11px;color:var(--aspms-muted)">${esc(l.created_at)}</div>
										</div>`
									)
									.join('')
							: '<div class="aspms-empty">Chưa có hoạt động nào.</div>'
					}
				</div>
			</div>
		`;
	}

	function renderBurndownSVG(data) {
		if (!data || data.length === 0) {
			return '<div class="aspms-empty">Chưa có Sprint đang chạy để hiển thị Burndown Chart.</div>';
		}
		const w = 480;
		const h = 210;
		const pad = 32;
		const maxVal = Math.max(10, ...data.map((d) => d.ideal));
		const xStep = (w - pad * 2) / Math.max(1, data.length - 1);
		const yScale = (val) => h - pad - (val / maxVal) * (h - pad * 2);

		const idealPts = data.map((d, i) => `${pad + i * xStep},${yScale(d.ideal)}`).join(' ');
		const actualPts = data
			.filter((d) => d.actual !== null)
			.map((d, i) => `${pad + i * xStep},${yScale(d.actual)}`)
			.join(' ');

		return `
			<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${w}px;height:auto">
				<line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h - pad}" stroke="#cbd5e1" stroke-width="1"/>
				<line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="#cbd5e1" stroke-width="1"/>
				<polyline fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5,5" points="${idealPts}"/>
				${actualPts ? `<polyline fill="none" stroke="#2563eb" stroke-width="3" points="${actualPts}"/>` : ''}
				${data
					.filter((d) => d.actual !== null)
					.map((d, i) => `<circle cx="${pad + i * xStep}" cy="${yScale(d.actual)}" r="4" fill="#2563eb"/>`)
					.join('')}
				<text x="${pad}" y="16" font-size="11" fill="#64748b">${maxVal} pts</text>
				<text x="${w - 130}" y="16" font-size="11" fill="#64748b">--- Lý tưởng | — Thực tế</text>
			</svg>
		`;
	}

	function renderVelocityBars(velocity) {
		if (!velocity.length) return '<div class="aspms-empty">Chưa có Sprint nào.</div>';
		return velocity
			.map((v) => {
				const pct = v.total_points ? Math.round((v.done_points / v.total_points) * 100) : 0;
				return `
					<div style="margin-bottom:12px">
						<div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px">
							<span><strong>${esc(v.name)}</strong> <span class="aspms-badge aspms-status-${esc(v.status)}">${esc(LABELS.sprintStatus[v.status] || v.status)}</span></span>
							<span>${v.done_points} / ${v.total_points} pts (${pct}%)</span>
						</div>
						<div class="aspms-progress-track">
							<div class="aspms-progress-fill ${v.status === 'completed' ? 'success' : ''}" style="width:${pct}%"></div>
						</div>
					</div>
				`;
			})
			.join('');
	}

	function renderWorkloadList(workload) {
		if (!workload.length) return '<div class="aspms-empty">Chưa có công việc nào được giao.</div>';
		return workload
			.map((w) => {
				const u = w.user_id ? getUser(w.user_id) : null;
				const pct = w.total ? Math.round((w.done / w.total) * 100) : 0;
				return `
					<div style="margin-bottom:12px">
						<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;margin-bottom:4px">
							<span style="display:flex;align-items:center;gap:8px">
								${u ? `<img class="aspms-avatar" src="${esc(u.avatar)}" alt=""/>` : ''}
								<strong>${u ? esc(u.name) : 'Chưa phân công'}</strong>
							</span>
							<span>${w.done}/${w.total} task (${w.points} pts)</span>
						</div>
						<div class="aspms-progress-track">
							<div class="aspms-progress-fill" style="width:${pct}%"></div>
						</div>
					</div>
				`;
			})
			.join('');
	}

	// --- 2. KANBAN BOARD ---
	function renderKanbanTab() {
		const activeSprint = state.sprints.find((s) => s.status === 'active');
		if (!activeSprint) {
			return `<div class="aspms-card aspms-empty">
				<p>Dự án hiện chưa có Sprint nào đang chạy (Active Sprint).</p>
				<button class="aspms-btn aspms-btn-primary" id="aspms-goto-planning">Đi tới Sprint Planning để bắt đầu Sprint</button>
			</div>`;
		}

		const sprintTasks = state.tasks.filter((t) => {
			if (Number(t.sprint_id) !== Number(activeSprint.id)) return false;
			if (state.filters.assignee !== 'all' && Number(t.assignee_id || 0) !== Number(state.filters.assignee)) return false;
			if (state.filters.priority !== 'all' && t.priority !== state.filters.priority) return false;
			return true;
		});

		const cols = [
			{ key: 'todo', title: 'Cần làm (To Do)' },
			{ key: 'in_progress', title: 'Đang làm (In Progress)' },
			{ key: 'in_review', title: 'Đang Review (In Review)' },
			{ key: 'done', title: 'Hoàn thành (Done)' },
		];

		return `
			<div class="aspms-toolbar">
				<div>
					<strong style="font-size:15px">${esc(activeSprint.name)}</strong>
					<span class="aspms-badge aspms-status-active" style="margin-left:8px">Đang chạy</span>
					<div style="font-size:12.5px;color:var(--aspms-muted);margin-top:2px">Mục tiêu: ${esc(activeSprint.goal || 'Không có')}</div>
				</div>
				<div class="aspms-toolbar-group">
					<select class="aspms-select" id="aspms-kb-assignee">
						<option value="all">Tất cả thành viên</option>
						${state.users.map((u) => `<option value="${u.id}" ${String(state.filters.assignee) === String(u.id) ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}
					</select>
					<select class="aspms-select" id="aspms-kb-priority">
						<option value="all">Mọi độ ưu tiên</option>
						${Object.entries(LABELS.priority).map(([k, v]) => `<option value="${k}" ${state.filters.priority === k ? 'selected' : ''}>${v}</option>`).join('')}
					</select>
					<button class="aspms-btn aspms-btn-success" id="aspms-btn-complete-sprint" data-id="${activeSprint.id}">Hoàn thành Sprint</button>
				</div>
			</div>
			<div class="aspms-kanban">
				${cols
					.map((col) => {
						const colTasks = sprintTasks.filter((t) => t.status === col.key);
						return `
							<div class="aspms-kanban-col" data-status="${col.key}">
								<div class="aspms-kanban-header">
									<span>${col.title}</span>
									<span class="aspms-points">${colTasks.length}</span>
								</div>
								${colTasks.map(renderKanbanCard).join('')}
							</div>
						`;
					})
					.join('')}
			</div>
		`;
	}

	function renderKanbanCard(t) {
		const u = t.assignee_id ? getUser(t.assignee_id) : null;
		return `
			<div class="aspms-kanban-card" draggable="true" data-task-id="${t.id}">
				<div style="display:flex;justify-content:space-between;align-items:center">
					<span class="aspms-task-code">${esc(t.task_code)}</span>
					<span class="aspms-badge aspms-type-${esc(t.type)}">${esc(LABELS.type[t.type] || t.type)}</span>
				</div>
				<div class="aspms-kanban-card-title" data-edit-task="${t.id}">${esc(t.title)}</div>
				<div class="aspms-kanban-card-footer">
					<div style="display:flex;align-items:center;gap:6px">
						<span class="aspms-badge aspms-prio-${esc(t.priority)}">${esc(LABELS.priority[t.priority] || t.priority)}</span>
						<span class="aspms-points">${t.story_points} pt</span>
					</div>
					${
						u
							? `<img class="aspms-avatar" src="${esc(u.avatar)}" title="${esc(u.name)}" alt="${esc(u.name)}"/>`
							: `<span style="font-size:11px;color:var(--aspms-muted)">Chưa giao</span>`
					}
				</div>
			</div>
		`;
	}

	function bindKanbanEvents() {
		const gotoBtn = document.getElementById('aspms-goto-planning');
		if (gotoBtn) {
			gotoBtn.addEventListener('click', () => {
				state.tab = 'planning';
				render();
			});
			return;
		}

		document.getElementById('aspms-kb-assignee').addEventListener('change', (e) => {
			state.filters.assignee = e.target.value;
			renderTab();
		});
		document.getElementById('aspms-kb-priority').addEventListener('change', (e) => {
			state.filters.priority = e.target.value;
			renderTab();
		});

		const completeBtn = document.getElementById('aspms-btn-complete-sprint');
		if (completeBtn) {
			completeBtn.addEventListener('click', async () => {
				if (!confirm('Hoàn thành Sprint này? Các task chưa Done sẽ được chuyển về Product Backlog.')) return;
				await api(`/sprints/${completeBtn.dataset.id}/complete`, { method: 'POST' });
				toast('Đã hoàn thành Sprint!');
				await refreshAll();
			});
		}

		// Card click to edit
		root.querySelectorAll('[data-edit-task]').forEach((el) => {
			el.addEventListener('click', () => {
				const task = state.tasks.find((t) => Number(t.id) === Number(el.dataset.editTask));
				if (task) openTaskModal(task);
			});
		});

		// Drag & Drop
		root.querySelectorAll('.aspms-kanban-card').forEach((card) => {
			card.addEventListener('dragstart', () => {
				state.draggedTaskId = Number(card.dataset.taskId);
				card.classList.add('dragging');
			});
			card.addEventListener('dragend', () => {
				card.classList.remove('dragging');
			});
		});

		root.querySelectorAll('.aspms-kanban-col').forEach((col) => {
			col.addEventListener('dragover', (e) => {
				e.preventDefault();
				col.classList.add('drag-over');
			});
			col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
			col.addEventListener('drop', async (e) => {
				e.preventDefault();
				col.classList.remove('drag-over');
				if (!state.draggedTaskId) return;
				const newStatus = col.dataset.status;
				await api('/tasks/reorder', {
					method: 'POST',
					body: { task_id: state.draggedTaskId, status: newStatus },
				});
				toast(`Đã chuyển sang ${LABELS.status[newStatus]}`);
				await refreshAll();
			});
		});
	}

	// --- 3. SPRINT PLANNING ---
	function renderPlanningTab() {
		const backlogTasks = state.tasks.filter((t) => !t.sprint_id);

		return `
			<div class="aspms-toolbar">
				<div>
					<strong style="font-size:15px">Lập kế hoạch Sprint (Sprint Planning)</strong>
					<div style="font-size:12.5px;color:var(--aspms-muted)">Kéo thả hoặc chọn nút chuyển để đưa công việc từ Product Backlog vào Sprint.</div>
				</div>
				<button class="aspms-btn aspms-btn-primary" id="aspms-btn-new-sprint">+ Tạo Sprint mới</button>
			</div>

			<div class="aspms-planning-grid">
				<div>
					<div class="aspms-card">
						<div class="aspms-card-title">
							<span>Product Backlog (${backlogTasks.length})</span>
							<button class="aspms-btn aspms-btn-sm" id="aspms-quick-add-backlog">+ Thêm nhanh</button>
						</div>
						<div class="aspms-drop-zone" data-drop-sprint="0">
							${
								backlogTasks.length
									? backlogTasks.map((t) => renderPlanningTaskRow(t, true)).join('')
									: '<div class="aspms-empty">Backlog trống.</div>'
							}
						</div>
					</div>
				</div>
				<div>
					${
						state.sprints.length
							? state.sprints
									.map((sp) => {
										const spTasks = state.tasks.filter((t) => Number(t.sprint_id) === Number(sp.id));
										const pts = spTasks.reduce((sum, t) => sum + Number(t.story_points || 0), 0);
										return `
											<div class="aspms-sprint-box">
												<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap">
													<div>
														<strong>${esc(sp.name)}</strong>
														<span class="aspms-badge aspms-status-${esc(sp.status)}" style="margin-left:6px">${esc(LABELS.sprintStatus[sp.status] || sp.status)}</span>
														<div style="font-size:12px;color:var(--aspms-muted);margin-top:3px">${esc(sp.start_date || 'Chưa đặt')} → ${esc(sp.end_date || 'Chưa đặt')} • ${pts} Story Points</div>
													</div>
													<div style="display:flex;gap:6px">
														${sp.status === 'planning' ? `<button class="aspms-btn aspms-btn-sm aspms-btn-primary" data-start-sprint="${sp.id}">Bắt đầu Sprint</button>` : ''}
														${sp.status === 'active' ? `<button class="aspms-btn aspms-btn-sm aspms-btn-success" data-complete-sprint="${sp.id}">Hoàn thành</button>` : ''}
													</div>
												</div>
												<div class="aspms-drop-zone" data-drop-sprint="${sp.id}">
													${
														spTasks.length
															? spTasks.map((t) => renderPlanningTaskRow(t, false)).join('')
															: '<div class="aspms-empty" style="padding:18px">Kéo thả task vào đây</div>'
													}
												</div>
											</div>
										`;
									})
									.join('')
							: '<div class="aspms-card aspms-empty">Chưa có Sprint nào. Hãy tạo Sprint mới.</div>'
					}
				</div>
			</div>
		`;
	}

	function renderPlanningTaskRow(t, isBacklog) {
		const u = t.assignee_id ? getUser(t.assignee_id) : null;
		const planningSprints = state.sprints.filter((s) => s.status !== 'completed');
		return `
			<div class="aspms-row" draggable="true" data-task-id="${t.id}" style="background:#fff;border-radius:6px;margin-bottom:6px;border:1px solid var(--aspms-border)">
				<div class="aspms-row-main">
					<span class="aspms-task-code">${esc(t.task_code)}</span>
					<span class="aspms-row-title" data-edit-task="${t.id}">${esc(t.title)}</span>
				</div>
				<div class="aspms-row-meta">
					<span class="aspms-points">${t.story_points} pt</span>
					${u ? `<img class="aspms-avatar" src="${esc(u.avatar)}" title="${esc(u.name)}" alt=""/>` : ''}
					${
						isBacklog && planningSprints.length
							? `<select class="aspms-select aspms-move-to-sprint" data-task-id="${t.id}" style="padding:3px 6px;font-size:11.5px">
									<option value="">→ Đưa vào Sprint</option>
									${planningSprints.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}
								</select>`
							: !isBacklog
							? `<button class="aspms-btn aspms-btn-sm" data-remove-from-sprint="${t.id}" title="Đưa về Backlog">← Backlog</button>`
							: ''
					}
				</div>
			</div>
		`;
	}

	function bindPlanningEvents() {
		document.getElementById('aspms-btn-new-sprint').addEventListener('click', () => openSprintModal());
		document.getElementById('aspms-quick-add-backlog').addEventListener('click', () => openTaskModal());

		root.querySelectorAll('[data-start-sprint]').forEach((btn) => {
			btn.addEventListener('click', async () => {
				try {
					await api(`/sprints/${btn.dataset.startSprint}/start`, { method: 'POST' });
					toast('Đã bắt đầu Sprint!');
					await refreshAll();
				} catch (err) {
					alert(err.message);
				}
			});
		});

		root.querySelectorAll('[data-complete-sprint]').forEach((btn) => {
			btn.addEventListener('click', async () => {
				await api(`/sprints/${btn.dataset.completeSprint}/complete`, { method: 'POST' });
				toast('Đã hoàn thành Sprint!');
				await refreshAll();
			});
		});

		root.querySelectorAll('.aspms-move-to-sprint').forEach((sel) => {
			sel.addEventListener('change', async () => {
				if (!sel.value) return;
				await api(`/tasks/${sel.dataset.taskId}`, {
					method: 'PUT',
					body: { sprint_id: Number(sel.value), status: 'todo' },
				});
				toast('Đã chuyển công việc vào Sprint!');
				await refreshAll();
			});
		});

		root.querySelectorAll('[data-remove-from-sprint]').forEach((btn) => {
			btn.addEventListener('click', async () => {
				await api(`/tasks/${btn.dataset.removeFromSprint}`, {
					method: 'PUT',
					body: { sprint_id: null, status: 'backlog' },
				});
				toast('Đã đưa về Product Backlog!');
				await refreshAll();
			});
		});

		root.querySelectorAll('[data-edit-task]').forEach((el) => {
			el.addEventListener('click', () => {
				const task = state.tasks.find((t) => Number(t.id) === Number(el.dataset.editTask));
				if (task) openTaskModal(task);
			});
		});

		// Drag & Drop between Backlog and Sprints
		root.querySelectorAll('[draggable="true"][data-task-id]').forEach((row) => {
			row.addEventListener('dragstart', () => {
				state.draggedTaskId = Number(row.dataset.taskId);
			});
		});

		root.querySelectorAll('.aspms-drop-zone').forEach((zone) => {
			zone.addEventListener('dragover', (e) => {
				e.preventDefault();
				zone.classList.add('drag-over');
			});
			zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
			zone.addEventListener('drop', async (e) => {
				e.preventDefault();
				zone.classList.remove('drag-over');
				if (!state.draggedTaskId) return;
				const targetSprintId = Number(zone.dataset.dropSprint);
				await api(`/tasks/${state.draggedTaskId}`, {
					method: 'PUT',
					body: {
						sprint_id: targetSprintId > 0 ? targetSprintId : null,
						status: targetSprintId > 0 ? 'todo' : 'backlog',
					},
				});
				toast(targetSprintId > 0 ? 'Đã thêm vào Sprint!' : 'Đã đưa về Backlog!');
				await refreshAll();
			});
		});
	}

	// --- 4. PRODUCT BACKLOG ---
	function renderBacklogTab() {
		const filtered = state.tasks.filter((t) => {
			if (state.filters.search) {
				const q = state.filters.search.toLowerCase();
				if (!t.title.toLowerCase().includes(q) && !t.task_code.toLowerCase().includes(q)) return false;
			}
			if (state.filters.type !== 'all' && t.type !== state.filters.type) return false;
			if (state.filters.priority !== 'all' && t.priority !== state.filters.priority) return false;
			return true;
		});

		return `
			<div class="aspms-toolbar">
				<div class="aspms-toolbar-group">
					<input type="text" class="aspms-input" id="aspms-bl-search" placeholder="Tìm mã hoặc tiêu đề..." value="${esc(state.filters.search)}"/>
					<select class="aspms-select" id="aspms-bl-type">
						<option value="all">Mọi loại</option>
						${Object.entries(LABELS.type).map(([k, v]) => `<option value="${k}" ${state.filters.type === k ? 'selected' : ''}>${v}</option>`).join('')}
					</select>
					<select class="aspms-select" id="aspms-bl-prio">
						<option value="all">Mọi độ ưu tiên</option>
						${Object.entries(LABELS.priority).map(([k, v]) => `<option value="${k}" ${state.filters.priority === k ? 'selected' : ''}>${v}</option>`).join('')}
					</select>
				</div>
				<button class="aspms-btn aspms-btn-primary" id="aspms-bl-new-task">+ Thêm Backlog Item</button>
			</div>

			<div class="aspms-list">
				${
					filtered.length
						? filtered
								.map((t) => {
									const u = t.assignee_id ? getUser(t.assignee_id) : null;
									const sp = t.sprint_id ? state.sprints.find((s) => Number(s.id) === Number(t.sprint_id)) : null;
									return `
										<div class="aspms-row">
											<div class="aspms-row-main">
												<span class="aspms-badge aspms-type-${esc(t.type)}">${esc(LABELS.type[t.type] || t.type)}</span>
												<span class="aspms-task-code">${esc(t.task_code)}</span>
												<span class="aspms-row-title" data-edit-task="${t.id}">${esc(t.title)}</span>
											</div>
											<div class="aspms-row-meta">
												<span style="font-size:12px;color:var(--aspms-muted)">${sp ? esc(sp.name) : 'Backlog'}</span>
												<span class="aspms-badge aspms-prio-${esc(t.priority)}">${esc(LABELS.priority[t.priority] || t.priority)}</span>
												<span class="aspms-points">${t.story_points} pt</span>
												<span class="aspms-assignee-pill">
													${u ? `<img class="aspms-avatar" src="${esc(u.avatar)}" alt=""/> ${esc(u.name)}` : 'Chưa giao'}
												</span>
												<button class="aspms-btn aspms-btn-sm" data-edit-task="${t.id}">Sửa</button>
											</div>
										</div>
									`;
								})
								.join('')
						: '<div class="aspms-empty">Không có công việc nào khớp bộ lọc.</div>'
				}
			</div>
		`;
	}

	function bindBacklogEvents() {
		document.getElementById('aspms-bl-search').addEventListener('input', (e) => {
			state.filters.search = e.target.value;
			renderTab();
		});
		document.getElementById('aspms-bl-type').addEventListener('change', (e) => {
			state.filters.type = e.target.value;
			renderTab();
		});
		document.getElementById('aspms-bl-prio').addEventListener('change', (e) => {
			state.filters.priority = e.target.value;
			renderTab();
		});
		document.getElementById('aspms-bl-new-task').addEventListener('click', () => openTaskModal());

		root.querySelectorAll('[data-edit-task]').forEach((el) => {
			el.addEventListener('click', () => {
				const task = state.tasks.find((t) => Number(t.id) === Number(el.dataset.editTask));
				if (task) openTaskModal(task);
			});
		});
	}

	// --- 5. PROJECTS MANAGEMENT ---
	function renderProjectsTab() {
		return `
			<div class="aspms-toolbar">
				<strong style="font-size:15px">Danh sách Dự án</strong>
				<button class="aspms-btn aspms-btn-primary" id="aspms-proj-create">+ Tạo dự án mới</button>
			</div>
			<div class="aspms-grid-2">
				${
					state.projects.length
						? state.projects
								.map((p) => {
									const total = Number(p.total_tasks || 0);
									const done = Number(p.done_tasks || 0);
									const pct = total ? Math.round((done / total) * 100) : 0;
									return `
										<div class="aspms-card">
											<div class="aspms-card-title">
												<span><span class="aspms-task-code">[${esc(p.project_key)}]</span> ${esc(p.name)}</span>
												<span class="aspms-badge aspms-status-${esc(p.status)}">${esc(p.status)}</span>
											</div>
											<p style="font-size:13px;color:var(--aspms-muted);margin:0 0 12px">${esc(p.description || 'Không có mô tả.')}</p>
											<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
												<span>Tiến độ: ${done}/${total} tasks</span>
												<strong>${pct}%</strong>
											</div>
											<div class="aspms-progress-track" style="margin-bottom:14px">
												<div class="aspms-progress-fill success" style="width:${pct}%"></div>
											</div>
											<div style="display:flex;gap:8px;justify-content:flex-end">
												<button class="aspms-btn aspms-btn-sm aspms-btn-primary" data-open-project="${p.id}">Mở bảng Scrum</button>
												<button class="aspms-btn aspms-btn-sm" data-edit-project="${p.id}">Sửa</button>
												<button class="aspms-btn aspms-btn-sm aspms-btn-danger" data-del-project="${p.id}">Xóa</button>
											</div>
										</div>
									`;
								})
								.join('')
						: '<div class="aspms-empty">Chưa có dự án nào.</div>'
				}
			</div>
		`;
	}

	function bindProjectsEvents() {
		document.getElementById('aspms-proj-create').addEventListener('click', () => openProjectModal());
		root.querySelectorAll('[data-open-project]').forEach((btn) => {
			btn.addEventListener('click', async () => {
				state.selectedProjectId = Number(btn.dataset.openProject);
				state.tab = 'kanban';
				await loadProjectData();
				render();
			});
		});
		root.querySelectorAll('[data-edit-project]').forEach((btn) => {
			btn.addEventListener('click', () => {
				const p = state.projects.find((item) => Number(item.id) === Number(btn.dataset.editProject));
				if (p) openProjectModal(p);
			});
		});
		root.querySelectorAll('[data-del-project]').forEach((btn) => {
			btn.addEventListener('click', async () => {
				if (!confirm('Xóa dự án này sẽ xóa toàn bộ Sprint và Task liên quan. Tiếp tục?')) return;
				const id = Number(btn.dataset.delProject);
				await api(`/projects/${id}`, { method: 'DELETE' });
				if (Number(state.selectedProjectId) === id) {
					state.selectedProjectId = null;
				}
				toast('Đã xóa dự án!');
				await loadInitial();
			});
		});
	}

	// --- MODALS ---
	function showModal(html, onBind) {
		const backdrop = document.createElement('div');
		backdrop.className = 'aspms-modal-backdrop';
		backdrop.innerHTML = `<div class="aspms-modal">${html}</div>`;
		document.body.appendChild(backdrop);

		const close = () => backdrop.remove();
		backdrop.addEventListener('click', (e) => {
			if (e.target === backdrop) close();
		});
		backdrop.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', close));
		onBind(backdrop, close);
	}

	function openProjectModal(project = null) {
		const isEdit = Boolean(project);
		showModal(
			`
			<div class="aspms-modal-header">
				<h3 class="aspms-modal-title">${isEdit ? 'Chỉnh sửa Dự án' : 'Tạo Dự án mới'}</h3>
				<button class="aspms-btn aspms-btn-sm" data-close-modal>✕</button>
			</div>
			<div class="aspms-form-row">
				<div class="aspms-form-group">
					<label class="aspms-form-label">Tên dự án *</label>
					<input class="aspms-input" id="m-proj-name" value="${esc(project?.name || '')}" placeholder="VD: Hệ thống ERP"/>
				</div>
				<div class="aspms-form-group">
					<label class="aspms-form-label">Mã dự án (Key) *</label>
					<input class="aspms-input" id="m-proj-key" value="${esc(project?.project_key || '')}" placeholder="VD: ERP" ${isEdit ? 'disabled' : ''}/>
				</div>
			</div>
			<div class="aspms-form-group">
				<label class="aspms-form-label">Mô tả</label>
				<textarea class="aspms-textarea" id="m-proj-desc" rows="3">${esc(project?.description || '')}</textarea>
			</div>
			<div class="aspms-modal-footer">
				<button class="aspms-btn" data-close-modal>Hủy</button>
				<button class="aspms-btn aspms-btn-primary" id="m-proj-save">${isEdit ? 'Lưu thay đổi' : 'Tạo dự án'}</button>
			</div>
			`,
			(modal, close) => {
				modal.querySelector('#m-proj-save').addEventListener('click', async () => {
					const name = modal.querySelector('#m-proj-name').value.trim();
					const project_key = modal.querySelector('#m-proj-key').value.trim().toUpperCase();
					const description = modal.querySelector('#m-proj-desc').value.trim();
					try {
						if (isEdit) {
							await api(`/projects/${project.id}`, { method: 'PUT', body: { name, description } });
							toast('Đã cập nhật dự án!');
						} else {
							const created = await api('/projects', { method: 'POST', body: { name, project_key, description } });
							state.selectedProjectId = Number(created.id);
							toast('Đã tạo dự án mới!');
						}
						close();
						await refreshAll();
					} catch (err) {
						alert(err.message);
					}
				});
			}
		);
	}

	function openSprintModal() {
		showModal(
			`
			<div class="aspms-modal-header">
				<h3 class="aspms-modal-title">Tạo Sprint mới</h3>
				<button class="aspms-btn aspms-btn-sm" data-close-modal>✕</button>
			</div>
			<div class="aspms-form-group">
				<label class="aspms-form-label">Tên Sprint *</label>
				<input class="aspms-input" id="m-sp-name" placeholder="VD: Sprint 4: Tối ưu hiệu năng"/>
			</div>
			<div class="aspms-form-group">
				<label class="aspms-form-label">Mục tiêu Sprint (Sprint Goal)</label>
				<textarea class="aspms-textarea" id="m-sp-goal" rows="2"></textarea>
			</div>
			<div class="aspms-form-row">
				<div class="aspms-form-group">
					<label class="aspms-form-label">Ngày bắt đầu</label>
					<input type="date" class="aspms-input" id="m-sp-start"/>
				</div>
				<div class="aspms-form-group">
					<label class="aspms-form-label">Ngày kết thúc</label>
					<input type="date" class="aspms-input" id="m-sp-end"/>
				</div>
			</div>
			<div class="aspms-modal-footer">
				<button class="aspms-btn" data-close-modal>Hủy</button>
				<button class="aspms-btn aspms-btn-primary" id="m-sp-save">Tạo Sprint</button>
			</div>
			`,
			(modal, close) => {
				modal.querySelector('#m-sp-save').addEventListener('click', async () => {
					const name = modal.querySelector('#m-sp-name').value.trim();
					const goal = modal.querySelector('#m-sp-goal').value.trim();
					const start_date = modal.querySelector('#m-sp-start').value;
					const end_date = modal.querySelector('#m-sp-end').value;
					try {
						await api('/sprints', {
							method: 'POST',
							body: { project_id: state.selectedProjectId, name, goal, start_date, end_date },
						});
						close();
						toast('Đã tạo Sprint mới!');
						await refreshAll();
					} catch (err) {
						alert(err.message);
					}
				});
			}
		);
	}

	function openTaskModal(task = null) {
		const isEdit = Boolean(task);
		const ptsOptions = [1, 2, 3, 5, 8, 13, 21];
		showModal(
			`
			<div class="aspms-modal-header">
				<h3 class="aspms-modal-title">${isEdit ? `[${esc(task.task_code)}] Chi tiết công việc` : 'Tạo Task / User Story mới'}</h3>
				<button class="aspms-btn aspms-btn-sm" data-close-modal>✕</button>
			</div>
			<div class="aspms-form-group">
				<label class="aspms-form-label">Tiêu đề *</label>
				<input class="aspms-input" id="m-t-title" value="${esc(task?.title || '')}" placeholder="VD: Xây dựng chức năng đăng nhập OAuth2"/>
			</div>
			<div class="aspms-form-group">
				<label class="aspms-form-label">Mô tả chi tiết / Acceptance Criteria</label>
				<textarea class="aspms-textarea" id="m-t-desc" rows="3">${esc(task?.description || '')}</textarea>
			</div>
			<div class="aspms-form-row">
				<div class="aspms-form-group">
					<label class="aspms-form-label">Loại (Type)</label>
					<select class="aspms-select" id="m-t-type">
						${Object.entries(LABELS.type).map(([k, v]) => `<option value="${k}" ${(task?.type || 'story') === k ? 'selected' : ''}>${v}</option>`).join('')}
					</select>
				</div>
				<div class="aspms-form-group">
					<label class="aspms-form-label">Độ ưu tiên (Priority)</label>
					<select class="aspms-select" id="m-t-prio">
						${Object.entries(LABELS.priority).map(([k, v]) => `<option value="${k}" ${(task?.priority || 'medium') === k ? 'selected' : ''}>${v}</option>`).join('')}
					</select>
				</div>
			</div>
			<div class="aspms-form-row">
				<div class="aspms-form-group">
					<label class="aspms-form-label">Giao cho (Task Assignment)</label>
					<select class="aspms-select" id="m-t-assignee">
						<option value="">-- Chưa phân công --</option>
						${state.users.map((u) => `<option value="${u.id}" ${Number(task?.assignee_id || 0) === Number(u.id) ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}
					</select>
				</div>
				<div class="aspms-form-group">
					<label class="aspms-form-label">Story Points</label>
					<select class="aspms-select" id="m-t-points">
						${ptsOptions.map((pt) => `<option value="${pt}" ${Number(task?.story_points || 3) === pt ? 'selected' : ''}>${pt} điểm</option>`).join('')}
					</select>
				</div>
			</div>
			<div class="aspms-form-row">
				<div class="aspms-form-group">
					<label class="aspms-form-label">Sprint</label>
					<select class="aspms-select" id="m-t-sprint">
						<option value="">Product Backlog</option>
						${state.sprints.map((s) => `<option value="${s.id}" ${Number(task?.sprint_id || 0) === Number(s.id) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
					</select>
				</div>
				<div class="aspms-form-group">
					<label class="aspms-form-label">Trạng thái</label>
					<select class="aspms-select" id="m-t-status">
						${Object.entries(LABELS.status).map(([k, v]) => `<option value="${k}" ${(task?.status || 'backlog') === k ? 'selected' : ''}>${v}</option>`).join('')}
					</select>
				</div>
			</div>
			<div class="aspms-modal-footer" style="justify-content:space-between">
				<div>
					${isEdit ? '<button class="aspms-btn aspms-btn-danger" id="m-t-delete">Xóa Task</button>' : ''}
				</div>
				<div style="display:flex;gap:8px">
					<button class="aspms-btn" data-close-modal>Hủy</button>
					<button class="aspms-btn aspms-btn-primary" id="m-t-save">${isEdit ? 'Lưu thay đổi' : 'Tạo công việc'}</button>
				</div>
			</div>
			`,
			(modal, close) => {
				modal.querySelector('#m-t-save').addEventListener('click', async () => {
					const payload = {
						project_id: state.selectedProjectId,
						title: modal.querySelector('#m-t-title').value.trim(),
						description: modal.querySelector('#m-t-desc').value.trim(),
						type: modal.querySelector('#m-t-type').value,
						priority: modal.querySelector('#m-t-prio').value,
						assignee_id: modal.querySelector('#m-t-assignee').value ? Number(modal.querySelector('#m-t-assignee').value) : null,
						story_points: Number(modal.querySelector('#m-t-points').value),
						sprint_id: modal.querySelector('#m-t-sprint').value ? Number(modal.querySelector('#m-t-sprint').value) : null,
						status: modal.querySelector('#m-t-status').value,
					};
					try {
						if (isEdit) {
							await api(`/tasks/${task.id}`, { method: 'PUT', body: payload });
							toast('Đã cập nhật công việc!');
						} else {
							await api('/tasks', { method: 'POST', body: payload });
							toast('Đã tạo công việc mới!');
						}
						close();
						await refreshAll();
					} catch (err) {
						alert(err.message);
					}
				});

				const delBtn = modal.querySelector('#m-t-delete');
				if (delBtn) {
					delBtn.addEventListener('click', async () => {
						if (!confirm('Xóa công việc này?')) return;
						await api(`/tasks/${task.id}`, { method: 'DELETE' });
						close();
						toast('Đã xóa công việc!');
						await refreshAll();
					});
				}
			}
		);
	}

	// Boot
	loadInitial();
})();
