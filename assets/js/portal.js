(() => {
  const projectUrl = 'https://orroipzsmlthpavqyavx.supabase.co';
  const publishableKey = 'sb_publishable_yz5VGfbXZ33xcwrkNVyhXw_Zcam17Rq';
  const form = document.querySelector('.portal-login');
  const email = form.elements.email, code = form.elements.code;
  const submit = form.querySelector('[type=submit]');
  const reset = document.querySelector('#portal-reset');
  const status = form.querySelector('[role=status]');
  const label = form.querySelector('label');
  const directory = document.querySelector('#portal-directory');
  const logout = document.querySelector('#portal-logout');
  if (!projectUrl || !publishableKey || !window.supabase) return;

  const { auth } = window.supabase.createClient(projectUrl, publishableKey, {
    auth:{ detectSessionInUrl:false, persistSession:true, autoRefreshToken:true }
  });
  let generation = 0;
  email.addEventListener('input', () => {
    if (email.hasAttribute('aria-invalid')) {
      email.removeAttribute('aria-invalid');
      status.textContent = 'We’ll email you a one-time code.';
    }
  });
  function login(message = 'We’ll email you a one-time code.') {
    generation++;
    email.removeAttribute('aria-invalid');
    directory.replaceChildren();
    logout.hidden = true;
    form.hidden = false;
    email.hidden = email.disabled = submit.disabled = false;
    reset.hidden = code.hidden = code.disabled = true;
    code.value = '';
    label.htmlFor = email.id;
    label.textContent = 'Log in with the email on the chapter roster.';
    submit.textContent = 'Email me a code';
    status.textContent = message;
  }
  function challenge() {
    email.hidden = email.disabled = true;
    reset.hidden = code.hidden = code.disabled = submit.disabled = false;
    label.htmlFor = code.id;
    label.textContent = 'Enter your login code';
    status.textContent = 'Check your inbox for an eight-digit code. It expires in 10 minutes.';
    submit.textContent = 'Log in';
    code.focus();
  }
  async function request(body, token) {
    const headers = {apikey:publishableKey, 'Content-Type':'application/json'};
    if (token) headers.Authorization = 'Bearer ' + token;
    return fetch(projectUrl + '/functions/v1/portal', {
      method:'POST', headers, body:JSON.stringify(body), cache:'no-store', signal:AbortSignal.timeout(20000)
    });
  }
  async function open(session) {
    const attempt = ++generation;
    try {
      const result = await request({action:'directory'},session.access_token);
      if (attempt !== generation) return;
      if ([401,403].includes(result.status)) {
        await auth.signOut({scope:'local'});
        login(result.status === 403 ? 'This account is not on the chapter roster.' : 'Please log in again.');
        return;
      }
      if (!result.ok) throw Error();
      const data = await result.json();
      if (attempt !== generation) return;
      if (!data.directory) throw Error();
      directory.innerHTML = data.directory;
      form.reset();
      form.hidden = true;
      logout.hidden = false;
    } catch {
      if (attempt === generation) login('Could not verify membership. Refresh to try again.');
    }
  }
  async function resume() {
    const attempt = ++generation;
    const {data} = await auth.getSession();
    if (attempt !== generation) return;
    if (data.session) await open(data.session);
    else login();
  }
  reset.onclick = () => { login(); email.focus(); };
  logout.onclick = async () => {
    login('Logging out…');
    const {error} = await auth.signOut({scope:'local'});
    login(error ? 'Could not finish logging out. Please retry after reconnecting.' : 'Logged out.');
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const address = email.value.trim().toLowerCase();
    const attempt = ++generation;
    submit.disabled = email.disabled = code.disabled = true;
    reset.hidden = true;
    status.textContent = 'Please wait…';
    try {
      if (code.hidden) {
        const result = await request({action:'request',email:address});
        if (attempt !== generation) return;
        if (result.status === 403) {
          const data = await result.json();
          if (attempt !== generation) return;
          if (data.code === 'not_on_roster') {
            login('This email isn’t on the chapter roster. Check the spelling or try another address.');
            email.setAttribute('aria-invalid', 'true');
            email.focus();
            return;
          }
        }
        if (!result.ok) throw Error();
        challenge();
      } else {
        const {data,error} = await auth.verifyOtp({email:address,token:code.value.trim(),type:'email'});
        if (attempt !== generation) return;
        if (error || !data.session) {
          challenge();
          status.textContent = 'Invalid or expired code. Try again or start over.';
        } else await open(data.session);
      }
    } catch {
      if (attempt === generation) login('Login is temporarily unavailable. Please try again later.');
    }
  };
  auth.onAuthStateChange(event => { if (event === 'SIGNED_OUT') login(); });
  window.addEventListener('pagehide', () => login());
  window.addEventListener('pageshow', event => { if (event.persisted) resume(); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !logout.hidden) resume();
  });
  status.textContent = 'Checking your session…';
  resume();
})();
