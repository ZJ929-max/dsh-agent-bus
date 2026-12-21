/**
 * Client half of dsh-agent-bus: a 「私信」 button in the composer tool row.
 *
 * Click it, pick a recipient from the live sessions, type the message, send.
 * The Host route does the same private delivery as agent_bus_post({private:true}):
 * in-process memory only, never written to the shared bus directory, numbered
 * #p1, #p2… — a third session looking that number up gets the same "no such
 * message" as for a number that never existed. Nothing here goes through a model.
 *
 * @module dsh-agent-bus/client
 */

window.__ModuleLoader__.load({
  id: 'dsh-agent-bus',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Authenticated host route; it keeps the /api prefix. */
    const ROUTE = '/api/local/dsh-agent-bus/private'

    /** Copy keyed by interface language. */
    const STRINGS = {
      en: {
        trigger: 'Private',
        heading: 'Private message',
        hint: 'Sent as your user (not as any session). Only the recipient can see it. It is kept in memory only (gone after a restart) and never enters the shared bus files or numbers.',
        to: 'To',
        noPeers: 'No other session is loaded right now.',
        text: 'Message',
        placeholder: 'Type the private message…',
        wake: 'Wake the recipient (opens a new turn)',
        hidden: 'Hidden info (not shown as a chat message — only enters the recipient\'s model context, once)',
        hiddenToggle: 'Hidden message',
        hiddenHint: 'Click, then type and send: the message is shown to this conversation\'s model only, once — not as a chat message.',
        hiddenArmed: 'Hidden message · armed ✓',
        hiddenFail: 'Could not arm — type /bus-hidden plus your text instead.',
        send: 'Send',
        sending: 'Sending…',
        cancel: 'Close',
        empty: 'Type the message first.',
        noTarget: 'Pick a recipient first.',
        ok: 'Private message sent.',
        failed: 'Could not send it. Try again.',
      },
      zh: {
        trigger: '私信',
        heading: '私密消息',
        hint: '以「你的用户」身份发出（不是以某个会话的名义）。只有对方能看到；只存在总线进程内存里（重启即失），不写盘、不进公共账本与公共编号。',
        to: '发给',
        noPeers: '目前没有其他已加载的会话。',
        text: '正文',
        placeholder: '输入只想让对方看到的内容…',
        wake: '唤醒对方（开新一轮）',
        hidden: '隐藏信息（不显示为对方的对话消息，只进它的模型上下文一次）',
        hiddenToggle: '隐藏消息',
        hiddenHint: '点一下，再输入内容并发送：只让当前对话的模型看到一次，不显示为对话消息。',
        hiddenArmed: '隐藏消息 · 已就绪 ✓',
        hiddenFail: '没能插入隐藏消息，请手动输入 /bus-hidden 正文',
        send: '发送',
        sending: '发送中…',
        cancel: '关闭',
        empty: '先写正文。',
        noTarget: '先选收件人。',
        ok: '私密消息已发出（只有对方能看到）。',
        failed: '发送失败，请重试。',
      },
    }

    /** Resolve the dictionary for the current interface language. */
    function strings() {
      const language = typeof navigator === 'object' && typeof navigator.language === 'string'
        ? navigator.language
        : 'en'
      return language.toLowerCase().startsWith('zh') ? STRINGS.zh : STRINGS.en
    }

    /** Styles for this entry only; every colour is a theme token. */
    const styles = {
      root: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        padding: '2px 2px 0',
        maxWidth: '440px',
        font: 'inherit',
        color: 'var(--dsw-alias-label-secondary)',
      },
      trigger: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        alignSelf: 'flex-start',
        padding: '2px 8px',
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: '999px',
        background: 'transparent',
        color: 'inherit',
        font: 'inherit',
        fontSize: '12px',
        lineHeight: '18px',
        cursor: 'pointer',
      },
      panel: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        padding: '10px',
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: '12px',
        background: 'var(--dsw-alias-bg-layer-1)',
        color: 'var(--dsw-alias-label-primary)',
      },
      heading: { fontSize: '12px', fontWeight: '600', lineHeight: '18px' },
      hint: { fontSize: '11px', lineHeight: '16px', color: 'var(--dsw-alias-label-secondary)' },
      label: { fontSize: '11px', lineHeight: '16px', color: 'var(--dsw-alias-label-secondary)' },
      select: {
        width: '100%',
        boxSizing: 'border-box',
        padding: '5px 8px',
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: '8px',
        background: 'var(--dsw-alias-bg-base)',
        color: 'var(--dsw-alias-label-primary)',
        font: 'inherit',
        fontSize: '13px',
        lineHeight: '20px',
      },
      input: {
        width: '100%',
        minHeight: '64px',
        maxHeight: '180px',
        resize: 'vertical',
        boxSizing: 'border-box',
        padding: '8px 10px',
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: '8px',
        background: 'var(--dsw-alias-bg-base)',
        color: 'var(--dsw-alias-label-primary)',
        font: 'inherit',
        fontSize: '13px',
        lineHeight: '20px',
        outline: 'none',
      },
      check: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', lineHeight: '18px', color: 'var(--dsw-alias-label-secondary)' },
      row: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' },
      note: { marginRight: 'auto', fontSize: '11px', lineHeight: '16px', color: 'var(--dsw-alias-label-secondary)' },
      ok: { marginRight: 'auto', fontSize: '11px', lineHeight: '16px', color: 'var(--dsw-alias-label-secondary)' },
      ghost: {
        padding: '4px 10px',
        border: '1px solid transparent',
        borderRadius: '8px',
        background: 'transparent',
        color: 'var(--dsw-alias-label-secondary)',
        font: 'inherit',
        fontSize: '12px',
        lineHeight: '18px',
        cursor: 'pointer',
      },
      primary: {
        padding: '4px 12px',
        border: '1px solid transparent',
        borderRadius: '8px',
        background: 'var(--dsw-alias-brand-primary)',
        color: 'var(--dsw-alias-bg-base)',
        font: 'inherit',
        fontSize: '12px',
        lineHeight: '18px',
        fontWeight: '600',
        cursor: 'pointer',
      },
    }

    /** The composer tool-row entry: a compact 「私信」 button that opens a small form. */
    function PrivateEntry(props) {
      const [open, setOpen] = React.useState(false)
      const [peers, setPeers] = React.useState([])
      const [loaded, setLoaded] = React.useState(false)
      const [to, setTo] = React.useState('')
      const [text, setText] = React.useState('')
      const [wake, setWake] = React.useState(true)
      const [hidden, setHidden] = React.useState(false)
      const [busy, setBusy] = React.useState(false)
      const [note, setNote] = React.useState('')
      const [done, setDone] = React.useState('')
      const inputRef = React.useRef(null)
      const sessionId = typeof props?.sessionId === 'string' ? props.sessionId : ''
      const copy = strings()

      React.useEffect(() => {
        if (!open) return undefined
        let live = true
        setNote('')
        fetch(`${ROUTE}?sessionId=${encodeURIComponent(sessionId)}`, { credentials: 'include' })
          .then((response) => (response.ok ? response.json() : null))
          .then((body) => {
            if (!live) return
            const list = Array.isArray(body?.sessions) ? body.sessions : []
            setPeers(list)
            setLoaded(true)
            setTo((current) => (current && list.some((peer) => peer.to === current)) ? current : (list[0]?.to ?? ''))
          })
          .catch(() => { if (live) setLoaded(true) })
        return () => { live = false }
      }, [open, sessionId])

      React.useEffect(() => {
        if (open && loaded && inputRef.current !== null) inputRef.current.focus()
      }, [open, loaded])

      const close = () => {
        setOpen(false)
        setNote('')
        setDone('')
        setText('')
      }

      const send = async () => {
        if (busy) return
        if (sessionId === '') { setNote(copy.failed); return }
        if (to === '') { setNote(copy.noTarget); return }
        if (text.trim().length === 0) { setNote(copy.empty); return }
        setBusy(true)
        setNote('')
        setDone('')
        try {
          const response = await fetch(ROUTE, {
            method: 'POST',
            credentials: 'include',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ sessionId, to, text, wake, hidden }),
          })
          const body = await response.json().catch(() => ({}))
          if (body?.ok === true) {
            setText('')
            setDone(copy.ok)
            return
          }
          setNote(typeof body?.error === 'string' && body.error.length > 0 ? body.error : copy.failed)
        } catch {
          setNote(copy.failed)
        } finally {
          setBusy(false)
        }
      }

      const onKeyDown = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          close()
          return
        }
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
          event.preventDefault()
          void send()
        }
      }

      if (!open) {
        return h(
          'div',
          { style: styles.root },
          h(
            'button',
            {
              type: 'button',
              style: styles.trigger,
              title: copy.hint,
              onClick: () => setOpen(true),
            },
            h('span', { 'aria-hidden': true, style: { fontSize: '13px', lineHeight: '14px' } }, '🔒'),
            h('span', null, copy.trigger),
          ),
        )
      }

      return h(
        'div',
        { style: styles.root },
        h(
          'div',
          { style: styles.panel },
          h('div', { style: styles.heading }, copy.heading),
          h('div', { style: styles.hint }, copy.hint),
          h('label', { style: styles.label }, copy.to),
          peers.length === 0
            ? h('div', { style: styles.hint }, copy.noPeers)
            : h(
                'select',
                {
                  style: styles.select,
                  value: to,
                  onChange: (event) => setTo(event.target.value),
                },
                ...peers.map((peer) => h('option', { key: peer.to, value: peer.to }, peer.label)),
              ),
          h('label', { style: styles.label }, copy.text),
          h('textarea', {
            ref: inputRef,
            style: styles.input,
            value: text,
            placeholder: copy.placeholder,
            spellCheck: false,
            onInput: (event) => setText(event.target.value),
            onKeyDown,
          }),
          h(
            'label',
            { style: styles.check },
            h('input', {
              type: 'checkbox',
              checked: wake,
              onChange: (event) => setWake(event.target.checked),
            }),
            h('span', null, copy.wake),
          ),
          h(
            'label',
            { style: styles.check },
            h('input', {
              type: 'checkbox',
              checked: hidden,
              onChange: (event) => setHidden(event.target.checked),
            }),
            h('span', null, copy.hidden),
          ),
          h(
            'div',
            { style: styles.row },
            done.length > 0 ? h('div', { style: styles.ok }, done) : null,
            note.length > 0 ? h('div', { style: styles.note }, note) : null,
            h('button', { type: 'button', style: styles.ghost, onClick: close, disabled: busy }, copy.cancel),
            h(
              'button',
              { type: 'button', style: styles.primary, onClick: () => void send(), disabled: busy },
              busy ? copy.sending : copy.send,
            ),
          ),
        ),
      )
    }

    /**
     * 隐藏消息：入口在输入框的原生「+」命令菜单里（commandUi 客户端动作），
     * 不再常驻工具栏。点击后往当前草稿最前面插入命令 `/bus-hidden `。
     * 用户照常输入正文、按发送，这条内容就作为隐藏消息只进入【当前对话】的模型
     * 上下文一次（不显示为对话消息、不入信箱）。不用选收件人 —— 想发给谁，
     * 直接在左侧切到那个对话即可。
     *
     * 动作由 commandUi 触发，拿不到 slot 的 inputActions；所以由一个挂在
     * composer overlay 里的无形组件按会话登记 inputActions，并显示插入失败提示。
     */
    const armBindings = new Map()
    let armFailure = { sessionId: '', seq: 0 }
    const armFailureListeners = new Set()

    function armHidden(session) {
      const sessionId = session && typeof session.sessionId === 'string' ? session.sessionId : ''
      const actions = armBindings.get(sessionId)
      try {
        // DSH's insertText(text, span) needs a span captured from captureInsertion();
        // passing nothing made the old version throw silently, so the button seemed dead.
        if (actions && typeof actions.captureInsertion === 'function' && typeof actions.insertText === 'function') {
          const span = actions.captureInsertion()
          const inserted = actions.insertText('/bus-hidden ', span)
          if (inserted !== false) return
        }
      } catch {
        // fall through to the visible hint below
      }
      armFailure = { sessionId, seq: armFailure.seq + 1 }
      for (const listener of Array.from(armFailureListeners)) listener()
    }

    /** 无形桥：登记当前会话的 inputActions，并在插入失败时就地提示。 */
    function HiddenBridge(props) {
      const sessionId = typeof props?.sessionId === 'string' ? props.sessionId : ''
      const actions = props?.inputActions
      const [failureSeq, setFailureSeq] = React.useState(0)
      const copy = strings()

      React.useEffect(() => {
        if (sessionId === '' || actions === undefined || actions === null) return undefined
        armBindings.set(sessionId, actions)
        return () => {
          if (armBindings.get(sessionId) === actions) armBindings.delete(sessionId)
        }
      }, [sessionId, actions])

      React.useEffect(() => {
        const sync = () => {
          if (armFailure.sessionId === sessionId) setFailureSeq(armFailure.seq)
        }
        armFailureListeners.add(sync)
        return () => { armFailureListeners.delete(sync) }
      }, [sessionId])

      React.useEffect(() => {
        if (failureSeq === 0) return undefined
        const timer = setTimeout(() => setFailureSeq(0), 4000)
        return () => clearTimeout(timer)
      }, [failureSeq])

      if (sessionId === '' || failureSeq === 0 || armFailure.sessionId !== sessionId || armFailure.seq !== failureSeq) return null
      return h(
        'div',
        {
          role: 'status',
          style: {
            position: 'absolute',
            left: 0,
            bottom: 'calc(100% + 8px)',
            zIndex: 30,
            padding: '4px 10px',
            border: '1px solid var(--dsw-alias-border-l1)',
            borderRadius: '999px',
            background: 'var(--dsw-alias-bg-layer-1)',
            color: 'var(--dsw-alias-state-error-primary)',
            fontSize: '11px',
            lineHeight: '18px',
            pointerEvents: 'none',
          },
        },
        copy.hiddenFail,
      )
    }

    /** Glyph for the "+" menu row. */
    function HiddenIcon() {
      return h(
        'svg',
        { viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M1.8 8s2.3-4.2 6.2-4.2S14.2 8 14.2 8s-2.3 4.2-6.2 4.2S1.8 8 1.8 8z' }),
        h('circle', { cx: 8, cy: 8, r: 1.9 }),
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.input.overlay', () =>
          ctx.slots.register(
            {
              name: 'conversation.input.overlay',
              id: 'agent-bus-hidden-bridge',
              order: 45,
              label: () => strings().hiddenToggle,
            },
            HiddenBridge,
          ),
        )
        ctx.inject(['commandUi'], (scope) => {
          scope.effect(() => scope.get('commandUi').register({
            name: 'hidden-message',
            label: () => strings().hiddenToggle,
            description: () => strings().hiddenHint,
            icon: HiddenIcon,
            available: () => true,
            ui: { kind: 'action', run: (session) => { armHidden(session) } },
          }), 'agent-bus: hidden-message command action')
        })
      },
    }
  },
})
