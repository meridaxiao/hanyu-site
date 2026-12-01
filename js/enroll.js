// ============================================
// 预约页：表单校验 + 打开邮件窗口（mailto），并提供"复制内容"备用
// ============================================
(() => {
  const EMAIL = 'meridaxiao2@gmail.com';
  const form = document.getElementById('enrollForm');
  if (!form) return;
  const successState = document.getElementById('successState');
  const mailText = document.getElementById('mailText');
  const copyBtn = document.getElementById('copyMail');
  const resetBtn = document.getElementById('resetForm');

  function getLang() {
    try { return localStorage.getItem('site-lang') === 'en' ? 'en' : 'zh'; } catch (e) { return 'zh'; }
  }
  function setError(id, msg) {
    const err = document.querySelector('[data-error-for="' + id + '"]');
    const input = document.getElementById(id);
    if (err) err.textContent = msg;
    if (input) input.classList.toggle('input-invalid', Boolean(msg));
  }
  function validate() {
    const en = getLang() === 'en';
    let ok = true;
    const name = document.getElementById('fullName').value.trim();
    setError('fullName', name ? '' : (en ? 'Please enter your name' : '请填写姓名'));
    if (!name) ok = false;

    const email = document.getElementById('email').value.trim();
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let emailMsg = '';
    if (!email) emailMsg = en ? 'Please enter your email' : '请填写邮箱';
    else if (!pattern.test(email)) emailMsg = en ? 'Invalid email format' : '邮箱格式不正确';
    setError('email', emailMsg);
    if (emailMsg) ok = false;

    const course = document.getElementById('course').value;
    setError('course', course ? '' : (en ? 'Please choose a course' : '请选择想试听的课程'));
    if (!course) ok = false;
    return ok;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;
    const en = getLang() === 'en';
    const val = (id) => document.getElementById(id).value.trim();
    const sel = (id) => { const s = document.getElementById(id); return s.selectedOptions[0] ? s.selectedOptions[0].textContent : ''; };
    const none = en ? 'Not provided' : '未填写';

    const subject = (en ? 'Free trial request: ' : '【免费试听预约】') + val('fullName');
    const lines = en
      ? ['Name: ' + val('fullName'), 'Email: ' + val('email'), 'Chinese level: ' + (val('level') ? sel('level') : none),
         'Time zone / city: ' + (val('timezone') || none), 'Course to try: ' + sel('course'), 'Goal / question: ' + (val('message') || none)]
      : ['姓名：' + val('fullName'), '邮箱：' + val('email'), '中文水平：' + (val('level') ? sel('level') : none),
         '所在时区/城市：' + (val('timezone') || none), '想试听的课程：' + sel('course'), '目标或问题：' + (val('message') || none)];
    const body = lines.join('\n');

    mailText.value = subject + '\n\n' + body;
    form.hidden = true;
    successState.hidden = false;
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const done = () => {
        const en = getLang() === 'en';
        const orig = copyBtn.textContent;
        copyBtn.textContent = en ? 'Copied!' : '已复制';
        setTimeout(() => { copyBtn.textContent = orig; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mailText.value).then(done, () => { mailText.select(); document.execCommand('copy'); done(); });
      } else { mailText.select(); document.execCommand('copy'); done(); }
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      ['fullName', 'email', 'course'].forEach((id) => setError(id, ''));
      form.hidden = false;
      successState.hidden = true;
    });
  }
})();
