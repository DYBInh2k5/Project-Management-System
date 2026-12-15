/* Agile Scrum PMS - Frontend Application v1.1.0 */
(function () {
	'use strict';

	const root = document.getElementById('aspms-root');
	if (!root || typeof ASPMS_CONFIG === 'undefined') {
		return;
	}

	const state = {
		tab: 'overview',
		fullscreen: false,
		darkMode: localStorage.getItem('aspms_dark') === '1',
		projects: [],
		selectedProjectId: null,
		sprints: [],
		tasks: [],
		myTasks: [],
		users: [],
		analytics: null,
		settings: { email_enabled: true, webhook_url: '' },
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
		scrumRole: { po: 'Product Owner', sm: 'Scrum Master', dev: 'Developer / Member' },
	};

	const ICONS = {
		chart: '<svg class="aspms-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
		kanban: '<svg class="aspms-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="12" rx="1"/><rect x="17" y="3" width="4" height="15" rx="1"/></svg>',
		sprint: '<svg class="aspms-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>',
		list: '<svg class="aspms-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
		check: '<svg class="aspms-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
		map: '<svg class="aspms-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="15" y2="6"/><line x1="7" y1="12" x2="21" y2="12"/><line x1="5" y1="18" x2="17" y2="18"/></svg>',
		folder: '<svg class="aspms-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
		settings: '<svg class="aspms-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
		moon: '<svg class="aspms-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
		sun: '<svg class="aspms-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
	};

	function canManage() {
		return Boolean(ASPMS_CONFIG.currentUser && ASPMS_CONFIG.currentUser.can_manage);
	}

	// --- API Helper ---
	async function api(path, options = {}) {
		const isFormData = options.body instanceof FormData;
		const headers = { 'X-WP-Nonce': ASPMS_CONFIG.nonce };
		if (!isFormData) {
			headers['Content-Type'] = 'application/json';
		}

		const res = await fetch(ASPMS_CONFIG.restUrl + path, {
			method: options.method || 'GET',
			headers,
			body: isFormData ? options.body : options.body ? JSON.stringify(options.body) : undefined,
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

	function dueBadge(dueDate, status) {
		if (!dueDate || status === 'done') return '';
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		const due = new Date(dueDate + 'T00:00:00');
		const diffDays = Math.round((due - today) / 86400000);
		if (diffDays < 0) return `<span class="aspms-badge aspms-due-overdue">Quá hạn ${Math.abs(diffDays)}d</span>`;
		if (diffDays <= 2) return `<span class="aspms-badge aspms-due-soon">Hạn ${dueDate}</span>`;
		return `<span class="aspms-badge aspms-due-ok">${dueDate}</span>`;
	}

	function exportBacklogCSV() {
		const project = getSelectedProject();
		const rows = [['Mã', 'Tiêu đề', 'Loại', 'Độ ưu tiên', 'Trạng thái', 'Story Points', 'Người thực hiện', 'Hạn chót']];
		state.tasks.forEach((t) => {
			const u = t.assignee_id ? getUser(t.assignee_id) : null;
			rows.push([
				t.task_code,
				`"${String(t.title || '').replace(/"/g, '""')}"`,
				LABELS.type[t.type] || t.type,
				LABELS.priority[t.priority] || t.priority,
				LABELS.status[t.status] || t.status,
				t.story_points,
				`"${u ? u.name : 'Chưa giao'}"`,
				t.due_date || '',
			]);
		});
		const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
		const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `${project ? project.project_key : 'backlog'}-tasks.csv`;
		a.click();
		URL.revokeObjectURL(url);
		toast('Đã xuất file CSV!');
	}

	// --- Data Loading ---
	async function loadInitial() {
		try {
			const requests = [api('/projects'), api('/users'), api('/my-tasks')];
			if (canManage()) {
				requests.push(api('/settings'), api('/integrations'));
			}
			const [projects, users, myTasks, settings, integrations] = await Promise.all(requests);
			state.projects = projects;
			state.users = users;
			state.myTasks = myTasks;
			if (settings) state.settings = settings;
			if (integrations) state.integrations = integrations;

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
		const [projects, myTasks] = await Promise.all([api('/projects'), api('/my-tasks')]);
		state.projects = projects;
		state.myTasks = myTasks;
		await loadProjectData();
		render();
	}

	// --- Render Shell ---
	function render() {
		const project = getSelectedProject();
		const roleLabel = LABELS.scrumRole[ASPMS_CONFIG.currentUser?.scrum_role || 'dev'] || 'Member';
		root.classList.toggle('aspms-fullscreen', state.fullscreen);
		root.classList.toggle('aspms-dark', state.darkMode);

		root.innerHTML = `
			<div class="aspms-topbar">
				<div class="aspms-brand">
					<div class="aspms-logo">AS</div>
					<div>
						<div class="aspms-brand-title">Agile Scrum PMS</div>
						<div class="aspms-brand-sub">${project ? `[${esc(project.project_key)}] ${esc(project.name)}` : 'Chưa có dự án'} • ${esc(roleLabel)}</div>
					</div>
				</div>
				<div class="aspms-topbar-actions">
					<select id="aspms-project-select" class="aspms-select" title="Chọn dự án">
						${state.projects.map((p) => `<option value="${p.id}" ${Number(p.id) === Number(state.selectedProjectId) ? 'selected' : ''}>[${esc(p.project_key)}] ${esc(p.name)}</option>`).join('')}
					</select>
					${project && project.wiki_url ? `<a class="aspms-btn" href="${esc(project.wiki_url)}" target="_blank" rel="noopener">Tài liệu / Wiki</a>` : ''}
					${canManage() ? '<button class="aspms-btn" id="aspms-btn-new-project">+ Dự án</button>' : ''}
					${project ? '<button class="aspms-btn aspms-btn-primary" id="aspms-btn-new-task">+ Tạo Task / Story</button>' : ''}
					<button class="aspms-btn" id="aspms-btn-dark" title="Đổi giao diện Sáng / Tối">${state.darkMode ? ICONS.sun : ICONS.moon}</button>
					<button class="aspms-btn" id="aspms-btn-fullscreen" title="Chế độ toàn màn hình">${state.fullscreen ? 'Thu gọn' : 'Toàn màn hình'}</button>
				</div>
			</div>
			<div class="aspms-nav">
				<button class="aspms-tab ${state.tab === 'overview' ? 'active' : ''}" data-tab="overview">${ICONS.chart} Theo dõi tiến độ</button>
				<button class="aspms-tab ${state.tab === 'kanban' ? 'active' : ''}" data-tab="kanban">${ICONS.kanban} Kanban Board</button>
				<button class="aspms-tab ${state.tab === 'planning' ? 'active' : ''}" data-tab="planning">${ICONS.sprint} Sprint Planning</button>
				<button class="aspms-tab ${state.tab === 'backlog' ? 'active' : ''}" data-tab="backlog">${ICONS.list} Product Backlog</button>
				<button class="aspms-tab ${state.tab === 'my_tasks' ? 'active' : ''}" data-tab="my_tasks">${ICONS.check} Việc của tôi (${state.myTasks.filter((t) => t.status !== 'done').length})</button>
				<button class="aspms-tab ${state.tab === 'roadmap' ? 'active' : ''}" data-tab="roadmap">${ICONS.map} Roadmap</button>
				<button class="aspms-tab ${state.tab === 'projects' ? 'active' : ''}" data-tab="projects">${ICONS.folder} Dự án (${state.projects.length})</button>
				${canManage() ? `<button class="aspms-tab ${state.tab === 'settings' ? 'active' : ''}" data-tab="settings">${ICONS.settings} Cài đặt & Phân quyền</button>` : ''}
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
		const newProjBtn = document.getElementById('aspms-btn-new-project');
		if (newProjBtn) {
			newProjBtn.addEventListener('click', () => openProjectModal());
		}
		const newTaskBtn = document.getElementById('aspms-btn-new-task');
		if (newTaskBtn) {
			newTaskBtn.addEventListener('click', () => openTaskModal());
		}
		document.getElementById('aspms-btn-dark').addEventListener('click', () => {
			state.darkMode = !state.darkMode;
			localStorage.setItem('aspms_dark', state.darkMode ? '1' : '0');
			render();
		});
		document.getElementById('aspms-btn-fullscreen').addEventListener('click', () => {
			state.fullscreen = !state.fullscreen;
			render();
		});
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
		if (state.tab === 'my_tasks') {
			main.innerHTML = renderMyTasksTab();
			bindMyTasksEvents();
			return;
		}
		if (state.tab === 'settings') {
			main.innerHTML = renderSettingsTab();
			bindSettingsEvents();
			return;
		}
		if (!getSelectedProject()) {
			main.innerHTML = `<div class="aspms-empty">Hãy tạo dự án đầu tiên để bắt đầu quản lý theo Agile/Scrum.</div>`;
			return;
		}

		if (state.tab === 'overview') {
			main.innerHTML = renderOverviewTab();
			bindOverviewEvents();
		} else if (state.tab === 'kanban') {
			main.innerHTML = renderKanbanTab();
			bindKanbanEvents();
		} else if (state.tab === 'planning') {
			main.innerHTML = renderPlanningTab();
			bindPlanningEvents();
		} else if (state.tab === 'backlog') {
			main.innerHTML = renderBacklogTab();
			bindBacklogEvents();
		} else if (state.tab === 'roadmap') {
			main.innerHTML = renderRoadmapTab();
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
			<div class="aspms-toolbar">
				<strong style="font-size:15px">Báo cáo & Theo dõi tiến độ</strong>
				<div class="aspms-toolbar-group">
					<button class="aspms-btn" id="aspms-ov-export">Xuất CSV</button>
					<button class="aspms-btn" id="aspms-ov-print">In báo cáo</button>
				</div>
			</div>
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

			<div class="aspms-card" style="margin-bottom:20px">
				<div class="aspms-card-title">Phân bổ trạng thái công việc (${a.total_tasks} tasks)</div>
				${renderStatusStackedBar(a.status_counts, a.total_tasks)}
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

	function renderStatusStackedBar(counts, total) {
		if (!total) return '<div class="aspms-empty" style="padding:12px">Chưa có công việc nào.</div>';
		const segments = [
			{ key: 'done', label: 'Hoàn thành', color: '#10b981' },
			{ key: 'in_review', label: 'Đang Review', color: '#f59e0b' },
			{ key: 'in_progress', label: 'Đang làm', color: '#3b82f6' },
			{ key: 'todo', label: 'Cần làm', color: '#64748b' },
			{ key: 'backlog', label: 'Backlog', color: '#cbd5e1' },
		];
		return `
			<div class="aspms-stacked-bar">
				${segments.map((s) => {
					const val = Number(counts?.[s.key] || 0);
					const pct = (val / total) * 100;
					return pct > 0 ? `<div style="width:${pct}%;background:${s.color}" title="${s.label}: ${val} tasks"></div>` : '';
				}).join('')}
			</div>
			<div class="aspms-stacked-legend">
				${segments.map((s) => `<span><i class="aspms-legend-dot" style="background:${s.color}"></i>${s.label}: <strong>${counts?.[s.key] || 0}</strong></span>`).join('')}
			</div>
		`;
	}

	function bindOverviewEvents() {
		document.getElementById('aspms-ov-export').addEventListener('click', exportBacklogCSV);
		document.getElementById('aspms-ov-print').addEventListener('click', () => window.print());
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
					${canManage() ? `<button class="aspms-btn aspms-btn-success" id="aspms-btn-complete-sprint" data-id="${activeSprint.id}">Hoàn thành Sprint</button>` : ''}
				</div>
			</div>
			<div class="aspms-kanban">
				${cols
					.map((col) => {
						const colTasks = sprintTasks.filter((t) => t.status === col.key);
						const colPts = colTasks.reduce((sum, t) => sum + Number(t.story_points || 0), 0);
						return `
							<div class="aspms-kanban-col" data-status="${col.key}">
								<div class="aspms-kanban-header">
									<span>${col.title}</span>
									<span class="aspms-points">${colTasks.length} • ${colPts} pt</span>
								</div>
								${colTasks.map(renderKanbanCard).join('')}
								<button class="aspms-kanban-quick-add" data-quick-status="${col.key}" data-quick-sprint="${activeSprint.id}">+ Thêm task</button>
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
				<div style="margin-bottom:8px">${dueBadge(t.due_date, t.status)}</div>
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

		root.querySelectorAll('[data-edit-task]').forEach((el) => {
			el.addEventListener('click', () => {
				const task = state.tasks.find((t) => Number(t.id) === Number(el.dataset.editTask));
				if (task) openTaskModal(task);
			});
		});

		root.querySelectorAll('.aspms-kanban-quick-add').forEach((btn) => {
			btn.addEventListener('click', () => {
				openTaskModal(null, {
					sprint_id: Number(btn.dataset.quickSprint),
					status: btn.dataset.quickStatus,
				});
			});
		});

		root.querySelectorAll('.aspms-kanban-card').forEach((card) => {
			card.addEventListener('dragstart', () => {
				state.draggedTaskId = Number(card.dataset.taskId);
				card.classList.add('dragging');
			});
			card.addEventListener('dragend', () => card.classList.remove('dragging'));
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
				${canManage() ? '<button class="aspms-btn aspms-btn-primary" id="aspms-btn-new-sprint">+ Tạo Sprint mới</button>' : ''}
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
														${canManage() && sp.status === 'planning' ? `<button class="aspms-btn aspms-btn-sm aspms-btn-primary" data-start-sprint="${sp.id}">Bắt đầu Sprint</button>` : ''}
														${canManage() && sp.status === 'active' ? `<button class="aspms-btn aspms-btn-sm aspms-btn-success" data-complete-sprint="${sp.id}">Hoàn thành</button>` : ''}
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
							: '<div class="aspms-card aspms-empty">Chưa có Sprint nào.</div>'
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
		const newSpBtn = document.getElementById('aspms-btn-new-sprint');
		if (newSpBtn) newSpBtn.addEventListener('click', () => openSprintModal());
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

		root.querySelectorAll('.aspms-kanban-quick-add').forEach((btn) => {
			btn.addEventListener('click', () => {
				openTaskModal(null, {
					sprint_id: Number(btn.dataset.quickSprint),
					status: btn.dataset.quickStatus,
				});
			});
		});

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
				<div class="aspms-toolbar-group">
					<button class="aspms-btn" id="aspms-bl-export">Xuất CSV</button>
					<button class="aspms-btn aspms-btn-primary" id="aspms-bl-new-task">+ Thêm Backlog Item</button>
				</div>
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
												${dueBadge(t.due_date, t.status)}
												<span style="font-size:12px;color:var(--aspms-muted)">${sp ? esc(sp.name) : 'Backlog'}</span>
												<span class="aspms-badge aspms-prio-${esc(t.priority)}">${esc(LABELS.priority[t.priority] || t.priority)}</span>
												<span class="aspms-points">${t.story_points} pt</span>
												<span class="aspms-assignee-pill">
													${u ? `<img class="aspms-avatar" src="${esc(u.avatar)}" alt=""/> ${esc(u.name)}` : 'Chưa giao'}
												</span>
												<button class="aspms-btn aspms-btn-sm" data-edit-task="${t.id}">Chi tiết</button>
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
		document.getElementById('aspms-bl-export').addEventListener('click', exportBacklogCSV);
		document.getElementById('aspms-bl-new-task').addEventListener('click', () => openTaskModal());

		root.querySelectorAll('[data-edit-task]').forEach((el) => {
			el.addEventListener('click', () => {
				const task = state.tasks.find((t) => Number(t.id) === Number(el.dataset.editTask));
				if (task) openTaskModal(task);
			});
		});

		root.querySelectorAll('.aspms-kanban-quick-add').forEach((btn) => {
			btn.addEventListener('click', () => {
				openTaskModal(null, {
					sprint_id: Number(btn.dataset.quickSprint),
					status: btn.dataset.quickStatus,
				});
			});
		});
	}

	// --- 5. MY TASKS ---
	function renderMyTasksTab() {
		return `
			<div class="aspms-toolbar">
				<div>
					<strong style="font-size:15px">Việc của tôi (My Tasks)</strong>
					<div style="font-size:12.5px;color:var(--aspms-muted)">Tất cả công việc được giao cho bạn xuyên suốt các dự án.</div>
				</div>
			</div>
			<div class="aspms-list">
				${
					state.myTasks.length
						? state.myTasks
								.map(
									(t) => `
									<div class="aspms-row">
										<div class="aspms-row-main">
											<span class="aspms-badge aspms-type-${esc(t.type)}">${esc(LABELS.type[t.type] || t.type)}</span>
											<span class="aspms-task-code">${esc(t.task_code)}</span>
											<span class="aspms-row-title" data-open-my-task="${t.id}">${esc(t.title)}</span>
										</div>
										<div class="aspms-row-meta">
											<span style="font-size:12px;color:var(--aspms-muted)">${esc(t.project_name || '')}${t.sprint_name ? ` • ${esc(t.sprint_name)}` : ''}</span>
											${dueBadge(t.due_date, t.status)}
											<select class="aspms-select aspms-my-status" data-task-id="${t.id}" style="padding:4px 8px;font-size:12px">
												${Object.entries(LABELS.status).map(([k, v]) => `<option value="${k}" ${t.status === k ? 'selected' : ''}>${v}</option>`).join('')}
											</select>
										</div>
									</div>
								`
								)
								.join('')
						: '<div class="aspms-empty">Bạn chưa được giao công việc nào.</div>'
				}
			</div>
		`;
	}

	function bindMyTasksEvents() {
		root.querySelectorAll('.aspms-my-status').forEach((sel) => {
			sel.addEventListener('change', async () => {
				await api(`/tasks/${sel.dataset.taskId}`, {
					method: 'PUT',
					body: { status: sel.value },
				});
				toast(`Đã cập nhật trạng thái: ${LABELS.status[sel.value]}`);
				await refreshAll();
			});
		});
		root.querySelectorAll('[data-open-my-task]').forEach((el) => {
			el.addEventListener('click', () => {
				const task = state.myTasks.find((t) => Number(t.id) === Number(el.dataset.openMyTask));
				if (task) openTaskModal(task);
			});
		});
	}

	// --- 6. ROADMAP / TIMELINE ---
	function renderRoadmapTab() {
		const datedSprints = state.sprints.filter((s) => s.start_date && s.end_date);
		const epics = state.tasks.filter((t) => t.type === 'epic');

		let minTs = Infinity;
		let maxTs = -Infinity;
		datedSprints.forEach((s) => {
			minTs = Math.min(minTs, new Date(s.start_date).getTime());
			maxTs = Math.max(maxTs, new Date(s.end_date).getTime());
		});
		const span = Math.max(1, maxTs - minTs);

		return `
			<div class="aspms-toolbar">
				<div>
					<strong style="font-size:15px">Roadmap & Timeline Sprint</strong>
					<div style="font-size:12.5px;color:var(--aspms-muted)">Lộ trình các Sprint và Epic theo dòng thời gian của dự án.</div>
				</div>
			</div>
			<div class="aspms-roadmap">
				${
					datedSprints.length
						? datedSprints
								.map((sp) => {
									const sTs = new Date(sp.start_date).getTime();
									const eTs = new Date(sp.end_date).getTime();
									const left = Math.round(((sTs - minTs) / span) * 100);
									const width = Math.max(12, Math.round(((eTs - sTs) / span) * 100));
									const pts = Number(sp.total_points || 0);
									const donePts = Number(sp.done_points || 0);
									const pct = pts ? Math.round((donePts / pts) * 100) : 0;
									return `
										<div class="aspms-roadmap-row">
											<div style="display:flex;justify-content:space-between;align-items:center">
												<div>
													<strong>${esc(sp.name)}</strong>
													<span class="aspms-badge aspms-status-${esc(sp.status)}" style="margin-left:6px">${esc(LABELS.sprintStatus[sp.status] || sp.status)}</span>
												</div>
												<span style="font-size:12px;color:var(--aspms-muted)">${esc(sp.start_date)} → ${esc(sp.end_date)} • ${donePts}/${pts} pts (${pct}%)</span>
											</div>
											<div class="aspms-roadmap-bar-track">
												<div class="aspms-roadmap-bar ${esc(sp.status)}" style="left:${Math.min(88, left)}%;width:${Math.min(100 - Math.min(88, left), width)}%">
													${pct}% hoàn thành
												</div>
											</div>
										</div>
									`;
								})
								.join('')
						: '<div class="aspms-card aspms-empty">Chưa có Sprint nào có ngày bắt đầu và kết thúc.</div>'
				}
			</div>
			${
				epics.length
					? `<div class="aspms-card" style="margin-top:16px">
						<div class="aspms-card-title">Danh sách Epics (${epics.length})</div>
						${epics.map((e) => `<div class="aspms-row"><div class="aspms-row-main"><span class="aspms-badge aspms-type-epic">Epic</span><span class="aspms-task-code">${esc(e.task_code)}</span><strong>${esc(e.title)}</strong></div><span class="aspms-points">${e.story_points} pt</span></div>`).join('')}
					</div>`
					: ''
			}
		`;
	}

	// --- 7. PROJECTS MANAGEMENT ---
	function renderProjectsTab() {
		return `
			<div class="aspms-toolbar">
				<strong style="font-size:15px">Danh sách Dự án</strong>
				${canManage() ? '<button class="aspms-btn aspms-btn-primary" id="aspms-proj-create">+ Tạo dự án mới</button>' : ''}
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
												${p.wiki_url ? `<a class="aspms-btn aspms-btn-sm" href="${esc(p.wiki_url)}" target="_blank" rel="noopener">Wiki</a>` : ''}
												<button class="aspms-btn aspms-btn-sm aspms-btn-primary" data-open-project="${p.id}">Mở bảng Scrum</button>
												${canManage() ? `<button class="aspms-btn aspms-btn-sm" data-edit-project="${p.id}">Sửa</button><button class="aspms-btn aspms-btn-sm aspms-btn-danger" data-del-project="${p.id}">Xóa</button>` : ''}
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
		const createBtn = document.getElementById('aspms-proj-create');
		if (createBtn) createBtn.addEventListener('click', () => openProjectModal());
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
				if (Number(state.selectedProjectId) === id) state.selectedProjectId = null;
				toast('Đã xóa dự án!');
				await loadInitial();
			});
		});
	}

	// --- 8. SETTINGS & SCRUM ROLES ---
	function renderSettingsTab() {
		return `
			<div class="aspms-grid-2">
				<div class="aspms-card">
					<div class="aspms-card-title">Phân quyền vai trò Scrum (Scrum Roles)</div>
					<p style="font-size:12.5px;color:var(--aspms-muted);margin-top:0">Product Owner & Scrum Master có quyền quản lý Dự án, Sprint và Cài đặt. Developer cập nhật Task, Kanban, Bình luận & Tệp đính kèm.</p>
					<div class="aspms-list">
						${state.users
							.map(
								(u) => `
								<div class="aspms-row">
									<div class="aspms-row-main">
										<img class="aspms-avatar" src="${esc(u.avatar)}" alt=""/>
										<div>
											<div style="font-weight:600;font-size:13px">${esc(u.name)}</div>
											<div style="font-size:11.5px;color:var(--aspms-muted)">${esc(u.email)}</div>
										</div>
									</div>
									<select class="aspms-select aspms-user-role-sel" data-user-id="${u.id}">
										${Object.entries(LABELS.scrumRole).map(([k, v]) => `<option value="${k}" ${u.scrum_role === k ? 'selected' : ''}>${v}</option>`).join('')}
									</select>
								</div>
							`
							)
							.join('')}
					</div>
				</div>
				<div class="aspms-card">
					<div class="aspms-card-title">Thông báo Email & Webhook (Slack / Discord)</div>
					<div class="aspms-form-group">
						<label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;cursor:pointer">
							<input type="checkbox" id="aspms-set-email" ${state.settings.email_enabled ? 'checked' : ''}/>
							Gửi Email qua WordPress khi giao việc hoặc đổi trạng thái
						</label>
					</div>
					<div class="aspms-form-group">
						<label class="aspms-form-label">Webhook URL (Slack / Discord)</label>
						<input class="aspms-input" style="width:100%" id="aspms-set-webhook" value="${esc(state.settings.webhook_url || '')}" placeholder="https://hooks.slack.com/services/... hoặc https://discord.com/api/webhooks/..."/>
					</div>
					<div style="display:flex;gap:8px">
						<button class="aspms-btn aspms-btn-primary" id="aspms-set-save">Lưu cài đặt</button>
						<button class="aspms-btn" id="aspms-set-test">Gửi thử Webhook</button>
					</div>
				</div>
			</div>
			${renderIntegrationsCard()}
		`;
	}

	function renderIntegrationsCard() {
		const integ = state.integrations || { plugins: [], github_webhook_url: '' };
		const statusLabel = {
			active: '<span class="aspms-badge aspms-status-active">Đã kích hoạt</span>',
			installed: '<span class="aspms-badge aspms-status-planning">Đã cài (Chưa bật)</span>',
			not_installed: '<span class="aspms-badge aspms-status-completed">Chưa cài</span>',
		};
		return `
			<div class="aspms-card" style="margin-top:16px">
				<div class="aspms-card-title">
					<span>Kết nối Plugin WordPress & GitHub Webhook</span>
					<span style="font-size:12px;color:var(--aspms-muted)">Mở rộng hệ sinh thái</span>
				</div>
				<div class="aspms-form-group">
					<label class="aspms-form-label">GitHub Webhook URL (Tự động ghi nhận commit/PR có chứa mã Task như [ECOM-6])</label>
					<div style="display:flex;gap:8px">
						<input class="aspms-input" style="flex:1" id="aspms-gh-webhook" readonly value="${esc(integ.github_webhook_url || '')}"/>
						<button class="aspms-btn" id="aspms-copy-gh">Copy URL</button>
					</div>
				</div>
				<div class="aspms-list">
					${(integ.plugins || [])
						.map(
							(pl) => `
							<div class="aspms-row">
								<div class="aspms-row-main" style="flex-direction:column;align-items:flex-start;gap:3px">
									<div style="display:flex;align-items:center;gap:8px">
										<strong>${esc(pl.name)}</strong>
										<span class="aspms-badge aspms-type-task">${esc(pl.category)}</span>
										${statusLabel[pl.status] || ''}
									</div>
									<div style="font-size:12px;color:var(--aspms-muted)">${esc(pl.description)}</div>
								</div>
								<div class="aspms-row-meta">
									${
										pl.status === 'not_installed'
											? `<a class="aspms-btn aspms-btn-sm aspms-btn-primary" href="${esc(pl.install_url)}" target="_blank" rel="noopener">Cài đặt Plugin</a>`
											: `<a class="aspms-btn aspms-btn-sm" href="${esc(pl.install_url)}" target="_blank" rel="noopener">Quản lý</a>`
									}
								</div>
							</div>
						`
						)
						.join('')}
				</div>
			</div>
		`;
	}

	function bindSettingsEvents() {
		root.querySelectorAll('.aspms-user-role-sel').forEach((sel) => {
			sel.addEventListener('change', async () => {
				await api(`/users/${sel.dataset.userId}/role`, {
					method: 'POST',
					body: { role: sel.value },
				});
				const u = getUser(sel.dataset.userId);
				if (u) u.scrum_role = sel.value;
				toast('Đã cập nhật vai trò Scrum!');
			});
		});

		document.getElementById('aspms-set-save').addEventListener('click', async () => {
			const email_enabled = document.getElementById('aspms-set-email').checked;
			const webhook_url = document.getElementById('aspms-set-webhook').value.trim();
			state.settings = await api('/settings', { method: 'POST', body: { email_enabled, webhook_url } });
			toast('Đã lưu cài đặt thông báo!');
		});

		document.getElementById('aspms-set-test').addEventListener('click', async () => {
			const webhook_url = document.getElementById('aspms-set-webhook').value.trim();
			try {
				await api('/settings/test-webhook', { method: 'POST', body: { webhook_url } });
				toast('Đã gửi thông báo thử nghiệm tới Webhook!');
			} catch (err) {
				alert(err.message);
			}
		});

		const copyGh = document.getElementById('aspms-copy-gh');
		if (copyGh) {
			copyGh.addEventListener('click', () => {
				const inp = document.getElementById('aspms-gh-webhook');
				inp.select();
				navigator.clipboard?.writeText(inp.value);
				toast('Đã copy GitHub Webhook URL!');
			});
		}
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
			<div class="aspms-form-group">
				<label class="aspms-form-label">Link Tài liệu / Wiki (BetterDocs, Notion, Google Docs)</label>
				<input class="aspms-input" id="m-proj-wiki" value="${esc(project?.wiki_url || '')}" placeholder="https://..."/>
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
					const wiki_url = modal.querySelector('#m-proj-wiki').value.trim();
					try {
						if (isEdit) {
							await api(`/projects/${project.id}`, { method: 'PUT', body: { name, description, wiki_url } });
							toast('Đã cập nhật dự án!');
						} else {
							const created = await api('/projects', { method: 'POST', body: { name, project_key, description, wiki_url } });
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

	async function openTaskModal(task = null, defaults = {}) {
		const isEdit = Boolean(task);
		const ptsOptions = [1, 2, 3, 5, 8, 13, 21];
		let sprintOptions = state.sprints;
		if (task && Number(task.project_id) !== Number(state.selectedProjectId)) {
			sprintOptions = await api(`/sprints?project_id=${task.project_id}`).catch(() => state.sprints);
		}
		const initSprintId = task ? task.sprint_id : (defaults.sprint_id || '');
		const initStatus = task ? task.status : (defaults.status || 'backlog');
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
						${sprintOptions.map((s) => `<option value="${s.id}" ${Number(initSprintId || 0) === Number(s.id) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
					</select>
				</div>
				<div class="aspms-form-group">
					<label class="aspms-form-label">Trạng thái</label>
					<select class="aspms-select" id="m-t-status">
						${Object.entries(LABELS.status).map(([k, v]) => `<option value="${k}" ${initStatus === k ? 'selected' : ''}>${v}</option>`).join('')}
					</select>
				</div>
			</div>
			<div class="aspms-form-group">
				<label class="aspms-form-label">Hạn hoàn thành (Due Date)</label>
				<input type="date" class="aspms-input" id="m-t-due" value="${esc(task?.due_date || '')}"/>
			</div>

			${
				isEdit
					? `
				<div class="aspms-modal-section">
					<div class="aspms-modal-section-title">Checklist / Subtasks <span id="m-t-subtasks-progress" style="font-weight:400;color:var(--aspms-muted)"></span></div>
					<div id="m-t-subtasks-list" style="margin-bottom:8px;font-size:12.5px;color:var(--aspms-muted)">Đang tải...</div>
					<div style="display:flex;gap:8px">
						<input class="aspms-input" id="m-t-subtask-input" placeholder="Thêm bước công việc con..." style="flex:1"/>
						<button class="aspms-btn aspms-btn-sm" id="m-t-subtask-add">+ Thêm</button>
					</div>
				</div>
				<div class="aspms-modal-section">
					<div class="aspms-modal-section-title">Tệp đính kèm (Attachments)</div>
					<div id="m-t-attachments-list" style="margin-bottom:8px;font-size:12.5px;color:var(--aspms-muted)">Đang tải...</div>
					<div style="display:flex;gap:8px;align-items:center">
						<input type="file" id="m-t-file-input" class="aspms-input" style="padding:4px"/>
						<button class="aspms-btn aspms-btn-sm" id="m-t-upload-btn">Tải lên</button>
					</div>
				</div>
				<div class="aspms-modal-section">
					<div class="aspms-modal-section-title">Bình luận (Comments)</div>
					<div id="m-t-comments-list" style="margin-bottom:10px;font-size:12.5px;color:var(--aspms-muted)">Đang tải...</div>
					<div style="display:flex;gap:8px">
						<input class="aspms-input" id="m-t-comment-input" placeholder="Nhập bình luận trao đổi..." style="flex:1"/>
						<button class="aspms-btn aspms-btn-sm aspms-btn-primary" id="m-t-comment-send">Gửi</button>
					</div>
				</div>
				`
					: ''
			}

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
						project_id: task ? Number(task.project_id) : state.selectedProjectId,
						title: modal.querySelector('#m-t-title').value.trim(),
						description: modal.querySelector('#m-t-desc').value.trim(),
						type: modal.querySelector('#m-t-type').value,
						priority: modal.querySelector('#m-t-prio').value,
						assignee_id: modal.querySelector('#m-t-assignee').value ? Number(modal.querySelector('#m-t-assignee').value) : null,
						story_points: Number(modal.querySelector('#m-t-points').value),
						sprint_id: modal.querySelector('#m-t-sprint').value ? Number(modal.querySelector('#m-t-sprint').value) : null,
						status: modal.querySelector('#m-t-status').value,
						due_date: modal.querySelector('#m-t-due').value || null,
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

				if (isEdit) {
					const loadAttachments = async () => {
						const listEl = modal.querySelector('#m-t-attachments-list');
						const items = await api(`/tasks/${task.id}/attachments`);
						if (!items.length) {
							listEl.innerHTML = 'Chưa có tệp đính kèm.';
							return;
						}
						listEl.innerHTML = items
							.map(
								(a) => `<div class="aspms-attachment-item">
									<a href="${esc(a.file_url)}" target="_blank" rel="noopener">${esc(a.file_name)}</a>
									<button class="aspms-btn aspms-btn-sm aspms-btn-danger" data-del-att="${a.id}">Xóa</button>
								</div>`
							)
							.join('');
						listEl.querySelectorAll('[data-del-att]').forEach((b) => {
							b.addEventListener('click', async () => {
								await api(`/attachments/${b.dataset.delAtt}`, { method: 'DELETE' });
								loadAttachments();
							});
						});
					};

					const loadComments = async () => {
						const listEl = modal.querySelector('#m-t-comments-list');
						const items = await api(`/tasks/${task.id}/comments`);
						if (!items.length) {
							listEl.innerHTML = 'Chưa có bình luận nào.';
							return;
						}
						listEl.innerHTML = items
							.map(
								(c) => `<div class="aspms-comment-item">
									<img class="aspms-avatar" src="${esc(c.avatar)}" alt=""/>
									<div style="flex:1">
										<div style="display:flex;justify-content:space-between;font-size:12px">
											<strong>${esc(c.user_name)}</strong>
											<span style="color:var(--aspms-muted)">${esc(c.created_at)}</span>
										</div>
										<div style="font-size:13px;margin-top:3px">${esc(c.content)}</div>
									</div>
								</div>`
							)
							.join('');
					};

					const loadSubtasks = async () => {
						const listEl = modal.querySelector('#m-t-subtasks-list');
						const progEl = modal.querySelector('#m-t-subtasks-progress');
						const items = await api(`/tasks/${task.id}/subtasks`);
						const doneCount = items.filter((s) => Number(s.is_done) === 1).length;
						progEl.textContent = items.length ? `(${doneCount}/${items.length})` : '';
						if (!items.length) {
							listEl.innerHTML = 'Chưa có công việc con nào.';
							return;
						}
						listEl.innerHTML = items
							.map(
								(s) => `<div class="aspms-attachment-item">
									<label style="display:flex;align-items:center;gap:8px;cursor:pointer;flex:1;${Number(s.is_done) === 1 ? 'text-decoration:line-through;opacity:0.6' : ''}">
										<input type="checkbox" class="m-t-sub-chk" data-sub-id="${s.id}" ${Number(s.is_done) === 1 ? 'checked' : ''}/>
										<span>${esc(s.title)}</span>
									</label>
									<button class="aspms-btn aspms-btn-sm aspms-btn-danger" data-del-sub="${s.id}">✕</button>
								</div>`
							)
							.join('');
						listEl.querySelectorAll('.m-t-sub-chk').forEach((chk) => {
							chk.addEventListener('change', async () => {
								await api(`/subtasks/${chk.dataset.subId}`, { method: 'PUT', body: { is_done: chk.checked ? 1 : 0 } });
								loadSubtasks();
							});
						});
						listEl.querySelectorAll('[data-del-sub]').forEach((b) => {
							b.addEventListener('click', async () => {
								await api(`/subtasks/${b.dataset.delSub}`, { method: 'DELETE' });
								loadSubtasks();
							});
						});
					};

					loadSubtasks();
					loadAttachments();
					loadComments();

					modal.querySelector('#m-t-subtask-add').addEventListener('click', async () => {
						const inp = modal.querySelector('#m-t-subtask-input');
						const title = inp.value.trim();
						if (!title) return;
						await api(`/tasks/${task.id}/subtasks`, { method: 'POST', body: { title } });
						inp.value = '';
						loadSubtasks();
					});

					modal.querySelector('#m-t-upload-btn').addEventListener('click', async () => {
						const fileInput = modal.querySelector('#m-t-file-input');
						if (!fileInput.files.length) return alert('Vui lòng chọn tệp cần tải lên.');
						const fd = new FormData();
						fd.append('file', fileInput.files[0]);
						try {
							await api(`/tasks/${task.id}/attachments`, { method: 'POST', body: fd });
							fileInput.value = '';
							toast('Đã tải lên tệp đính kèm!');
							loadAttachments();
						} catch (err) {
							alert(err.message);
						}
					});

					modal.querySelector('#m-t-comment-send').addEventListener('click', async () => {
						const input = modal.querySelector('#m-t-comment-input');
						const content = input.value.trim();
						if (!content) return;
						try {
							await api(`/tasks/${task.id}/comments`, { method: 'POST', body: { content } });
							input.value = '';
							toast('Đã gửi bình luận!');
							loadComments();
						} catch (err) {
							alert(err.message);
						}
					});

					modal.querySelector('#m-t-delete').addEventListener('click', async () => {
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
