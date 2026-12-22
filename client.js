// SPDX-License-Identifier: LicenseRef-PerryLink-MPLNC-1.0
// Copyright (c) 2026 ZJ929-max
// This Source Code Form is subject to the terms of the MPLNC-1.0
// License (PerryLink edition, revised 2026-12-21). If a copy of the License was not distributed with this file, You
// can obtain one at https://github.com/PerryLink/mplnc/blob/main/LICENSE.
// No license is granted to Anthropic, PBC or any other Excluded Party.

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
        titleShow: 'Show title tags for this reply',
        titleHide: 'Hide title tags for this reply',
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
        titleShow: '显示本轮的会话标题标签',
        titleHide: '隐藏本轮的会话标题标签',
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

    /** 本轮（同一个 turn）里所有助手正文容器：按钮 → 回合尾节点 → 同回合的 assistant 节点。 */
    function titleTurnBodies(button) {
      const seat = button.closest('[data-turn-tail], [data-chat-turn]')
      if (!seat) return []
      const turn = seat.getAttribute('data-turn-tail') || seat.getAttribute('data-chat-turn')
      if (!turn) return []
      const scope = button.closest('[data-chat-flow]') || document
      const bodies = []
      let nodes
      try {
        nodes = scope.querySelectorAll(`[data-chat-turn="${turn}"]`)
      } catch {
        return []
      }
      for (const node of nodes) {
        for (const body of node.querySelectorAll('.xMeOpW_body')) bodies.push(body)
      }
      return bodies
    }

    let titleRebuild = () => {}

    /** 助手回复操作行里的「本轮标题标签」开关：默认关，只对这一轮显隐；图标样式与同行其它操作一致。 */
    function TitleToggleAction() {
      const buttonRef = React.useRef(null)
      const [on, setOn] = React.useState(false)
      React.useEffect(() => {
        const button = buttonRef.current
        if (!button) return
        setOn(titleTurnBodies(button).some(body => body.getAttribute('data-agent-bus-titles') === 'on'))
      }, [])
      const label = on ? strings().titleHide : strings().titleShow
      const onClick = () => {
        const button = buttonRef.current
        if (!button) return
        const bodies = titleTurnBodies(button)
        if (bodies.length === 0) return
        const next = !bodies.some(body => body.getAttribute('data-agent-bus-titles') === 'on')
        for (const body of bodies) {
          if (next) body.setAttribute('data-agent-bus-titles', 'on')
          else body.removeAttribute('data-agent-bus-titles')
        }
        setOn(next)
        titleRebuild()
      }
      return h('button', {
        ref: buttonRef,
        type: 'button',
        className: 'ab-title-toggle',
        // 与标准操作图标同一套尺寸/颜色（内联写死，避免全局 button 样式把它盖成黑块）
        style: {
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 'calc(28px + var(--dsh-content-font-delta, 0px))',
          height: 'calc(28px + var(--dsh-content-font-delta, 0px))',
          padding: '6px', border: 'none', borderRadius: 'var(--dsw-radius-sm)',
          background: 'transparent', color: 'var(--dsw-alias-label-tertiary, #9aa0a6)', cursor: 'pointer',
          opacity: 0.78,
        },
        'aria-label': label,
        'aria-pressed': on,
        title: label,
        onClick,
      }, h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 1.15, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M2.9 3.1h4.3l5.9 5.9-4.3 4.3-5.9-5.9z' }),
        // 图标自带的小圆孔：关闭时是空心圆环，开启时直接点亮成 DSH 主题蓝（不加深线条）
        on
          ? h('circle', { cx: 5.3, cy: 5.5, r: 1.35, fill: 'var(--dsw-alias-link, #4d6bfe)', stroke: 'none' })
          : h('circle', { cx: 5.3, cy: 5.5, r: 0.85 })))
    }

    /**
     * 在助手最终回复里，把已知会话名旁边浮出一个小标签显示它此刻的标题。
     * 纯显示层：不改回复原文、不可选中、不拦截鼠标；标题映射从宿主路由取。
     * 只处理已落定的回复（data-streaming 的流式消息跳过），DOM 变动时防抖重算。
     */
    /** 操作行图标样式：照抄标准操作图标（28px 方块、透明底、tertiary 字色），hover 才有底色，按下只提亮一档。 */
    function ensureTitleToggleStyle() {
      if (typeof document === 'undefined' || !document.head) return
      let style = document.getElementById('agent-bus-title-toggle-style')
      if (!style) {
        style = document.createElement('style')
        style.id = 'agent-bus-title-toggle-style'
        document.head.appendChild(style)
      }
      style.textContent = '.ab-title-toggle:hover{background:var(--dsw-alias-interactive-bg-hover)!important;color:var(--dsw-alias-label-secondary)!important;opacity:1!important}.ab-title-toggle:focus-visible{outline:none;color:var(--dsw-alias-label-secondary)!important;opacity:1!important}.ab-title-toggle[aria-pressed="true"]{opacity:1!important}'
    }

    function installNameTitleDecorations() {
      if (typeof document === 'undefined' || typeof window === 'undefined' || !document.body) return () => {}
      // 插件热重载时先收掉上一实例的覆盖层/监听，再装新的（否则旧层会一直留着）。
      if (typeof window.__agentBusNameTitlesDispose === 'function') {
        try { window.__agentBusNameTitlesDispose() } catch { /* 旧实例清理失败不挡新实例 */ }
      }
      const NAMES_ROUTE = '/api/local/dsh-agent-bus/names'
      let names = []
      const layer = document.createElement('div')
      layer.id = 'agent-bus-name-titles'
      layer.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:40;overflow:hidden;'
      document.body.appendChild(layer)
      let timer = 0
      let loading = false
      const schedule = (delay = 220) => {
        if (timer) clearTimeout(timer)
        timer = setTimeout(rebuild, delay)
      }

      const refreshNames = async () => {
        if (loading) return
        loading = true
        try {
          const response = await fetch(NAMES_ROUTE, { credentials: 'include' })
          if (response.ok) {
            const body = await response.json().catch(() => null)
            if (body && body.ok === true && Array.isArray(body.names)) {
              names = body.names
              schedule(0)
            }
          }
        } catch {
          // 取不到名字表时保持现状
        } finally {
          loading = false
        }
      }

      let entries = []
      let rafId = 0

      const place = () => {
        rafId = 0
        for (const entry of entries) {
          try {
            const rects = entry.range.getClientRects()
            const rect = rects && rects.length ? rects[0] : null
            if (rect && rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight) {
              entry.chip.style.display = ''
              entry.chip.style.left = `${Math.round(rect.right + 3)}px`
              entry.chip.style.top = `${Math.round(rect.top - 9)}px`
            } else {
              entry.chip.style.display = 'none'
            }
          } catch {
            entry.chip.style.display = 'none'
          }
        }
      }
      const schedulePlace = () => {
        if (rafId) return
        rafId = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(place) : setTimeout(place, 16)
      }

      const rebuild = () => {
        timer = 0
        try {
          for (const entry of entries) entry.chip.remove()
          entries = []
          if (names.length === 0) return
          const sorted = [...names].filter(item => item && item.name && item.name.length >= 2)
            .sort((a, b) => b.name.length - a.name.length)
          // 只处理用户点开「标题标签」的那一轮（标记在对应回合的助手正文上）
          const bodies = document.querySelectorAll('.xMeOpW_body[data-agent-bus-titles="on"]')
          for (const body of bodies) {
            if (body.closest && body.closest('[data-streaming]')) continue
            const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, {
              acceptNode(node) {
                const parent = node.parentElement
                if (!parent) return NodeFilter.FILTER_REJECT
                if (parent.closest('pre, code, a, button, textarea, input, [contenteditable="true"], .xMeOpW_reasoning, [data-turn-process-inline], .xMeOpW_stopped')) return NodeFilter.FILTER_REJECT
                if (!node.nodeValue || node.nodeValue.trim() === '') return NodeFilter.FILTER_REJECT
                return NodeFilter.FILTER_ACCEPT
              },
            })
            let textNode
            while ((textNode = walker.nextNode())) {
              const text = textNode.nodeValue || ''
              const taken = []
              for (const item of sorted) {
                let from = 0
                for (;;) {
                  const idx = text.indexOf(item.name, from)
                  if (idx < 0) break
                  const end = idx + item.name.length
                  if (taken.some(([start, stop]) => idx < stop && end > start)) { from = idx + 1; continue }
                  taken.push([idx, end])
                  try {
                    if (item.title) {
                      const range = document.createRange()
                      range.setStart(textNode, idx)
                      range.setEnd(textNode, end)
                      const shortTitle = item.title.length > 20 ? `${item.title.slice(0, 19)}…` : item.title
                      const chip = document.createElement('span')
                      chip.textContent = shortTitle
                      chip.title = `当前标题：${item.title}`
                      chip.dataset.agentBusTitle = item.name
                      chip.style.cssText = 'position:fixed;display:none;font-family:inherit;font-size:10px;line-height:13px;padding:0 4px;border-radius:999px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,0.14));color:var(--dsw-alias-label-secondary,#8a8f98);font-weight:400;white-space:nowrap;letter-spacing:0;pointer-events:none;'
                      layer.appendChild(chip)
                      entries.push({ range, chip })
                    }
                  } catch {
                    // 布局未就绪时跳过这一处
                  }
                  from = end
                }
              }
            }
          }
          place()
        } catch {
          // 装饰失败只影响显示，不影响对话
        }
      }

      titleRebuild = rebuild
      const observer = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          const target = record.target
          if (layer.contains && layer.contains(target)) continue
          if (target && target.nodeType === 1 && target.id === 'agent-bus-name-titles') continue
          relevant = true
          break
        }
        if (relevant) schedule(240)
      })
      observer.observe(document.body, { childList: true, subtree: true, characterData: true })
      // 滚动/缩放只重算坐标（同一帧 rAF），不重建标签 → 不再闪
      const onScroll = () => schedulePlace()
      window.addEventListener('scroll', onScroll, true)
      window.addEventListener('resize', onScroll, true)
      const timerRefresh = setInterval(() => { refreshNames() }, 15000)
      refreshNames()
      schedule(500)
      const dispose = () => {
        observer.disconnect()
        window.removeEventListener('scroll', onScroll, true)
        window.removeEventListener('resize', onScroll, true)
        clearInterval(timerRefresh)
        layer.remove()
        titleRebuild = () => {}
        if (window.__agentBusNameTitlesDispose === dispose) window.__agentBusNameTitlesDispose = null
      }
      window.__agentBusNameTitlesDispose = dispose
      return dispose
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ensureTitleToggleStyle()
        installNameTitleDecorations()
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
        ctx.slots.inject('conversation.chat.assistant-actions', () =>
          ctx.slots.register(
            {
              name: 'conversation.chat.assistant-actions',
              id: 'agent-bus-title-toggle',
              order: 30,
              label: () => strings().titleShow,
            },
            TitleToggleAction,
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
