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

  const weekdayZh = ['日', '一', '二', '三', '四', '五', '六'];
  const weekdayEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function getLang() {
    try {
      return localStorage.getItem('site-lang') === 'en' ? 'en' : 'zh';
    } catch (e) {
      return 'zh';
    }
  }

  function formatMonthLabel(y, m) {
    return getLang() === 'en' ? `${monthEn[m]} ${y}` : `${y}年${m + 1}月`;
  }

  function formatFullDate(d) {
    if (getLang() === 'en') {
      const w = weekdayEn[d.getDay()];
      return `${monthEn[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} (${w})`;
    }
    const w = weekdayZh[d.getDay()];
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（周${w}）`;
  }

  function noDateSelectedText() {
    return getLang() === 'en'
      ? 'No date selected yet — please click a date in the calendar'
      : '尚未选择日期 — 请在日历中点击一个日期';
  }

  function selectedPrefixText() {
    return getLang() === 'en' ? 'Selected: ' : '已选择：';
  }

  function sundayTitleText() {
    return getLang() === 'en' ? 'No classes scheduled on Sundays' : '周日暂不安排课程';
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
        btn.title = sundayTitleText();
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
          selectedReadout.textContent = `${selectedPrefixText()}${formatFullDate(cellDate)}`;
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

  // 语言切换按钮也需要刷新日历文字（月份名、星期、选中提示）
  document.querySelectorAll('.lang-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      renderCalendar();
      if (selectedDate) {
        selectedReadout.textContent = `${selectedPrefixText()}${formatFullDate(selectedDate)}`;
        if (dateDisplay) dateDisplay.value = formatFullDate(selectedDate);
      } else {
        selectedReadout.textContent = noDateSelectedText();
      }
    });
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
    const lang = getLang();

    const fullName = document.getElementById('fullName').value.trim();
    if (!fullName) {
      setError('fullName', lang === 'en' ? 'Please enter your name' : '请填写姓名');
      valid = false;
    } else {
      setError('fullName', '');
    }

    const email = document.getElementById('email').value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setError('email', lang === 'en' ? 'Please enter your email' : '请填写邮箱');
      valid = false;
    } else if (!emailPattern.test(email)) {
      setError('email', lang === 'en' ? 'Invalid email format' : '邮箱格式不正确');
      valid = false;
    } else {
      setError('email', '');
    }

    const course = document.getElementById('course').value;
    if (!course) {
      setError('course', lang === 'en' ? 'Please select a target course' : '请选择目标课程');
      valid = false;
    } else {
      setError('course', '');
    }

    return valid;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;

    const lang = getLang();
    const data = {
      fullName: document.getElementById('fullName').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      level: document.getElementById('level').value,
      course: document.getElementById('course').selectedOptions[0]?.textContent || '',
      date: dateDisplay.value || (lang === 'en' ? 'Not specified' : '未指定'),
      message: document.getElementById('message').value.trim(),
    };

    // 简化版提交：通过 mailto 打开邮件客户端
    // 后续接入 Formspree 等服务后，将此处替换为 fetch() 提交
    const subjectPrefix = lang === 'en' ? 'Enrollment Request' : '【报名预约】';
    const subject = encodeURIComponent(`${subjectPrefix} ${data.fullName} — ${data.course}`);

    const bodyLines = lang === 'en'
      ? [
          `Name: ${data.fullName}`,
          `Email: ${data.email}`,
          `Phone/WeChat: ${data.phone || 'Not provided'}`,
          `Chinese level: ${data.level || 'Not provided'}`,
          `Target course: ${data.course}`,
          `Preferred date: ${data.date}`,
          `Notes: ${data.message || 'None'}`,
        ]
      : [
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
      selectedReadout.textContent = noDateSelectedText();
      renderCalendar();
      form.hidden = false;
      successState.hidden = true;
    });
  }
})();
