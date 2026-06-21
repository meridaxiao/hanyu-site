// ============================================
// 报名预约页 — 日历 + 表单逻辑
// ============================================

(() => {
  const grid = document.getElementById('calendarGrid');
  const monthLabel = document.getElementById('monthLabel');
  const prevBtn = document.getElementById('prevMonth');
  const nextBtn = document.getElementById('nextMonth');
  const selectedReadout = document.getElementById('selectedReadout');
  const dateDisplay = document.getElementById('dateDisplay');

  if (!grid) return; // 安全防护：非报名页不执行

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth(); // 0-indexed
  let selectedDate = null; // Date object

  const weekdayFmt = ['日', '一', '二', '三', '四', '五', '六'];

  function formatMonthLabel(y, m) {
    return `${y}年${m + 1}月`;
  }

  function formatFullDate(d) {
    const w = weekdayFmt[d.getDay()];
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（周${w}）`;
  }

  function isSunday(d) { return d.getDay() === 0; }

  function renderCalendar() {
    grid.innerHTML = '';
    monthLabel.textContent = formatMonthLabel(viewYear, viewMonth);

    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = firstDay.getDay(); // 0=Sun
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    // 上月填充
    for (let i = 0; i < startOffset; i++) {
      const filler = document.createElement('span');
      filler.className = 'cal-cell cal-filler';
      grid.appendChild(filler);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(viewYear, viewMonth, day);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-cell cal-day';
      btn.textContent = String(day);

      const isPast = cellDate < today;
      const isSun = isSunday(cellDate);

      if (isPast) {
        btn.classList.add('cal-disabled');
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
      } else if (isSun) {
        btn.classList.add('cal-disabled');
        btn.disabled = true;
        btn.title = '周日暂不安排课程';
      } else {
        btn.classList.add('cal-available');
        btn.setAttribute('aria-label', formatFullDate(cellDate));
      }

      if (
        selectedDate &&
        cellDate.getFullYear() === selectedDate.getFullYear() &&
        cellDate.getMonth() === selectedDate.getMonth() &&
        cellDate.getDate() === selectedDate.getDate()
      ) {
        btn.classList.add('cal-selected');
        btn.setAttribute('aria-pressed', 'true');
      }

      if (!isPast && !isSun) {
        btn.addEventListener('click', () => {
          selectedDate = cellDate;
          renderCalendar();
          selectedReadout.textContent = `已选择：${formatFullDate(cellDate)}`;
          if (dateDisplay) dateDisplay.value = formatFullDate(cellDate);
        });
      }

      grid.appendChild(btn);
    }
  }

  prevBtn.addEventListener('click', () => {
    viewMonth -= 1;
    if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
    renderCalendar();
  });

  nextBtn.addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
    renderCalendar();
  });

  renderCalendar();

  // ============ 表单校验与提交 ============
  const form = document.getElementById('enrollForm');
  const successState = document.getElementById('successState');
  const resetBtn = document.getElementById('resetForm');

  function setError(fieldId, message) {
    const errEl = document.querySelector(`[data-error-for="${fieldId}"]`);
    const inputEl = document.getElementById(fieldId);
    if (errEl) errEl.textContent = message;
    if (inputEl) inputEl.classList.toggle('input-invalid', Boolean(message));
  }

  function validate() {
    let valid = true;

    const fullName = document.getElementById('fullName').value.trim();
    if (!fullName) {
      setError('fullName', '请填写姓名');
      valid = false;
    } else {
      setError('fullName', '');
    }

    const email = document.getElementById('email').value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setError('email', '请填写邮箱');
      valid = false;
    } else if (!emailPattern.test(email)) {
      setError('email', '邮箱格式不正确');
      valid = false;
    } else {
      setError('email', '');
    }

    const course = document.getElementById('course').value;
    if (!course) {
      setError('course', '请选择目标课程');
      valid = false;
    } else {
      setError('course', '');
    }

    return valid;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;

    const data = {
      fullName: document.getElementById('fullName').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      level: document.getElementById('level').value,
      course: document.getElementById('course').value,
      date: dateDisplay.value || '未指定',
      message: document.getElementById('message').value.trim(),
    };

    // 简化版提交：通过 mailto 打开邮件客户端
    // 后续接入 Formspree 等服务后，将此处替换为 fetch() 提交
    const subject = encodeURIComponent(`【报名预约】${data.fullName} — ${data.course}`);
    const bodyLines = [
      `姓名：${data.fullName}`,
      `邮箱：${data.email}`,
      `电话/微信：${data.phone || '未填写'}`,
      `中文水平：${data.level || '未填写'}`,
      `目标课程：${data.course}`,
      `意向日期：${data.date}`,
      `补充说明：${data.message || '无'}`,
    ];
    const body = encodeURIComponent(bodyLines.join('\n'));
    const mailtoLink = `mailto:teacher@example.com?subject=${subject}&body=${body}`;

    window.location.href = mailtoLink;

    form.hidden = true;
    successState.hidden = false;
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      selectedDate = null;
      dateDisplay.value = '';
      selectedReadout.textContent = '尚未选择日期 — 请在日历中点击一个日期';
      renderCalendar();
      form.hidden = false;
      successState.hidden = true;
    });
  }
})();
