"use strict";
/* LOGICA E SCHERMATE DEL GIOCO: la funzione Ft e' l'intero componente di gioco.
   Contiene lo stato (useState), le regole (esiti della notte, voto, tribunale, elezioni) e le
   schermate di ogni fase (benvenuto, impostazione, passaggi segreti, esiti, udienza, voto, fine). */
/*
  GLOSSARIO DELLE VARIABILI DI STATO PIU' USATE (il codice originale era minificato):
    e / t   = fase corrente / cambia fase     n / r  = nomi inseriti / cambia nomi
    i / a   = giocatori (id, name, role, status, bondId...) / cambia giocatori
    o / s   = numero del turno (round)        c / l  = posizione nel giro dei passaggi
    u / d   = schermata sbloccata dal giocatore di turno (privacy) / cambia
    f / p   = stato della notte (azioni, sospetti...)      m / h = bollettino pubblico / cambia
    y / b   = voti del turno                  x / ee = scelta in corso nella scheda
    S / C   = secondi del timer / cambia      te / ne = timer attivo / cambia
    re / w  = vincitore (Mafia o Legalita')   ie / ae = pannello Regole 2.0 aperto / cambia
    oe      = giocatori ancora in gioco       T = giocatore di turno
  I nomi lunghi (magistrateId, hearing, chronicle...) sono gia' espliciti.
  Fasi (e): welcome, setup, rolePass, roundIntro, secretPass, resolution, magistrateReview,
  discussion, votePass, voteResult, magistrateElectionPass/Result, policeElectionPass/Result, gameOver.
*/
function Ft() {
  let [e, t] = (0, v.useState)(`welcome`),
    [n, r] = (0, v.useState)(kt),
    [i, a] = (0, v.useState)([]),
    [o, s] = (0, v.useState)(1),
    [playMs, setPlayMs] = (0, v.useState)(0),
    [c, l] = (0, v.useState)(0),
    [u, d] = (0, v.useState)(!1),
    [f, p] = (0, v.useState)(Mt()),
    [m, h] = (0, v.useState)([]),
    [g, _] = (0, v.useState)(``),
    [y, b] = (0, v.useState)({}),
    [x, ee] = (0, v.useState)(void 0),
    [S, C] = (0, v.useState)(300),
    [te, ne] = (0, v.useState)(!1),
    [re, w] = (0, v.useState)(null),
    [ie, ae] = (0, v.useState)(!1),
    [pendingRetaliation, setPendingRetaliation] = (0, v.useState)(null),
    [bossAbstentionNotice, setBossAbstentionNotice] = (0, v.useState)(!1),
    [investigationLog, setInvestigationLog] = (0, v.useState)([]),
    [interrogationLog, setInterrogationLog] = (0, v.useState)([]),
    [interrogationTargetId, setInterrogationTargetId] = (0, v.useState)(null),
    [magistrateId, setMagistrateId] = (0, v.useState)(null),
    [magistrateReplaced, setMagistrateReplaced] = (0, v.useState)(!1),
    [magistrateExit, setMagistrateExit] = (0, v.useState)(null),
    [electionPending, setElectionPending] = (0, v.useState)(!1),
    [postElectionPhase, setPostElectionPhase] = (0, v.useState)(null),
    [witnessId, setWitnessId] = (0, v.useState)(null),
    [witnessHistory, setWitnessHistory] = (0, v.useState)([]),
    [electionVotesState, setElectionVotesState] = (0, v.useState)({}),
    [policeIntel, setPoliceIntel] = (0, v.useState)([]),
    [hearing, setHearing] = (0, v.useState)(HR0),
    [voteHistory, setVoteHistory] = (0, v.useState)([]),
    [qOpen, setQOpen] = (0, v.useState)(!1),
    [cnOffer, setCnOffer] = (0, v.useState)(cnLoad),
    [cnAsk, setCnAsk] = (0, v.useState)(!1),
    [policePending, setPolicePending] = (0, v.useState)(!1),
    [vyf, setVyf] = (0, v.useState)(null),
    [lang, setLangS] = (0, v.useState)(() => {
      let d = cnLoad();
      return d && (d.s.lang === `it` || d.s.lang === `en` || d.s.lang === `scn`)
        ? d.s.lang
        : cnLang();
    }),
    [chronicle, setChronicle] = (0, v.useState)([]),
    [privNotes, setPrivNotes] = (0, v.useState)([]),
    [recapOpen, setRecapOpen] = (0, v.useState)(!1),
    [suspendAsk, setSuspendAsk] = (0, v.useState)(!1),
    [pauseView, setPauseView] = (0, v.useState)(`menu`),
    [xpState, setXpState] = (0, v.useState)(`idle`),
    [cnPanel, setCnPanel] = (0, v.useState)(!1),
    [cnFromImport, setCnFromImport] = (0, v.useState)(!1),
    [cnLocalWarn, setCnLocalWarn] = (0, v.useState)(!1),
    [cnImpErr, setCnImpErr] = (0, v.useState)(``),
    [cnNewAsk, setCnNewAsk] = (0, v.useState)(!1),
    cnFileRef = (0, v.useRef)(null),
    [bossMsgOpen, setBossMsgOpen] = (0, v.useState)(null),
    [bossMsgSel, setBossMsgSel] = (0, v.useState)(null),
    [tipOpen, setTipOpen] = (0, v.useState)(!1),
    [voterId, setVoterId] = (0, v.useState)(null),
    [pickSel, setPickSel] = (0, v.useState)(null),
    [caseOrder, setCaseOrder] = (0, v.useState)(cnShuffle6),
    [cfg, setCfg] = (0, v.useState)(CN_CFG0),
    [tipSel, setTipSel] = (0, v.useState)(null),
    [resumeRecap, setResumeRecap] = (0, v.useState)(!1),
    [recapPending, setRecapPending] = (0, v.useState)([]),
    [rsNames, setRsNames] = (0, v.useState)({}),
    [discReady, setDiscReady] = (0, v.useState)(!0),
    [magSug, setMagSug] = (0, v.useState)(void 0),
    _ap = cnApply(lang),
    L = (k, ...a) => {
      let q = (LB[lang] || LB.scn)[k];
      return typeof q === `function` ? q(...a) : q;
    },
    // ══════ LINGUA E TRADUZIONE ══════
    setLang = (z) => {
      setLangS(z);
      try {
        window.localStorage.setItem(`cosanostra.lang`, z);
      } catch {}
    },
    oe = (0, v.useMemo)(() => i.filter((e) => e.status === `active`), [i]),
    goalOf = (role, base) => {
      if (role === `Boss`) {
        let a = cfg.justice === `boss`,
          b = cfg.mafia === `elect`;
        return a && b
          ? X`Non farti arrestare né uccidere e fai eleggere un mafioso Magistrato.`
          : a
            ? X`Non farti arrestare né uccidere e porta la Mafia alla maggioranza numerica.`
            : b
              ? X`Evita il carcere e fai eleggere un mafioso Magistrato.`
              : base;
      }
      return cfg.mafia === `elect` && role === `Magistrato`
        ? base + ` ` + X`Non lasciare che un mafioso diventi Magistrato.`
        : cfg.mafia === `elect` && role === `Cittadino`
          ? base + ` ` + X`Non eleggere un mafioso come Magistrato.`
          : base;
    },
    bossAlone = !oe.some((e) => e.role === `Mafioso`),
    noBoss = !oe.some((e) => e.role === `Boss`),
    mafCnt = oe.filter((e) => e.role === `Mafioso`).length,
    genOrder = () => {
      let row = cnCaseTable[caseOrder[(Math.max(1, o) - 1) % 6]] || cnCaseTable[0],
        boss = oe.find((x) => x.role === `Boss`),
        mafs = cnShuffle(oe.filter((x) => x.role === `Mafioso`)),
        mag = oe.find((x) => x.id === magistrateId),
        pol = oe.find((x) => x.role === `Poliziotto`),
        wit = oe.find((x) => x.id === witnessId),
        used = new Set(),
        slots = row.map((tok) => ({ tok: tok.replace(`*`, ``), star: tok.includes(`*`), pl: null }));
      // 1) ruoli fissi: chi non è più in gioco semplicemente salta il turno
      slots.forEach((sl) => {
        let cand =
          sl.tok === `B`
            ? boss
            : sl.tok === `M1`
              ? mafs[0]
              : sl.tok === `M2`
                ? mafs[1]
                : sl.tok === `G`
                  ? mag
                  : sl.tok === `P`
                    ? pol
                    : null;
        cand && !used.has(cand.id) && ((sl.pl = cand), used.add(cand.id));
      });
      // 2) il testimone oculare occupa lo slot con l'asterisco
      slots.forEach((sl) => {
        sl.star && wit && !used.has(wit.id) && ((sl.pl = wit), used.add(wit.id));
      });
      // 3) gli altri cittadini riempiono gli slot rimasti, in ordine casuale
      let pool = cnShuffle(oe.filter((x) => x.role === `Cittadino` && !used.has(x.id)));
      slots.forEach((sl) => {
        if (sl.pl || !/^C/.test(sl.tok)) return;
        let nx = pool.shift();
        nx && ((sl.pl = nx), used.add(nx.id));
      });
      let res = slots.map((sl) => sl.pl).filter(Boolean);
      // 4) chiunque sia rimasto fuori dalla tabella gioca in fondo, in ordine casuale
      cnShuffle(oe.filter((x) => !used.has(x.id))).forEach((x) => res.push(x));
      // 5) vincoli di sicurezza (ruoli sovrapposti, es. Magistrato corrotto)
      for (let it = 0; it < 12; it++) {
        let pairs = [],
          moved = !1;
        boss &&
          oe
            .filter((x) => x.role === `Mafioso`)
            .forEach((m) => m.id !== boss.id && pairs.push([boss.id, m.id]));
        mag && pol && mag.id !== pol.id && pairs.push([mag.id, pol.id]);
        pairs.forEach(([x, y]) => {
          let ix = res.findIndex((z) => z.id === x),
            iy = res.findIndex((z) => z.id === y);
          if (ix > iy) {
            let [mv] = res.splice(ix, 1);
            (res.splice(iy, 0, mv), (moved = !0));
          }
        });
        if (!moved) break;
      }
      return res;
    },
    so = (0, v.useMemo)(genOrder, [oe, magistrateId, witnessId, o, caseOrder]),
    T =
      e === `rolePass`
        ? i[c]
        : e === `secretPass`
          ? so[c]
          : e === `votePass`
            ? voterId === null
              ? void 0
              : oe.find((z) => z.id === voterId)
            : e === `magistrateElectionPass`
              ? cnBossBefore(oe)[c]
              : e === `magistrateReview` || e === `policeElectionPass`
                ? oe.find((e) => e.id === magistrateId)
                : void 0;
  ((0, v.useEffect)(() => {
    if (e !== `discussion` || !te || S <= 0) return;
    let t = window.setInterval(() => C((e) => e - 1), 1e3);
    return () => window.clearInterval(t);
  }, [e, te, S]),
    (0, v.useEffect)(() => {
      S === 0 && ne(!1);
    }, [S]));
  (0, v.useEffect)(() => {
    if (
      ![`resolution`, `voteResult`, `magistrateElectionResult`, `policeElectionResult`].includes(
        e,
      ) ||
      !m.length
    )
      return;
    setChronicle((cc) => {
      let fresh = m.filter((ln) => !cc.some((x) => x.r === o && x.lines.includes(ln)));
      return fresh.length ? [...cc, { r: o, ph: e, lines: fresh }] : cc;
    });
  }, [e, m, o]);
  (0, v.useEffect)(() => {
    if (cnOffer) return;
    if (e === `welcome` || e === `setup` || e === `gameIntro` || e === `gameOver`) {
      cnClear();
      return;
    }
    let snap = JSON.stringify({
      v: 1,
      t: Date.now(),
      s: {
        phase: e,
        names: n,
        players: i,
        round: o,
        cursor: c,
        night: f,
        msgs: m,
        votes: y,
        timer: S,
        winner: re,
        pendingRetaliation,
        bossAbstentionNotice,
        investigationLog,
        interrogationLog,
        interrogationTargetId,
        magistrateId,
        magistrateReplaced,
        magistrateExit,
        electionPending,
        postElectionPhase,
        caseOrder,
        cfg,
        witnessId,
        witnessHistory,
        electionVotesState,
        policeIntel,
        hearing,
        voteHistory,
        playMs,
        policePending,
        lang,
        magSug,
        chronicle,
        privNotes,
      },
    });
    window.__cnSnap = snap;
    try {
      window.localStorage.setItem(CN_KEY, snap);
    } catch {}
  }, [
    cnOffer,
    e,
    n,
    i,
    o,
    c,
    f,
    m,
    y,
    S,
    re,
    pendingRetaliation,
    bossAbstentionNotice,
    investigationLog,
    interrogationLog,
    interrogationTargetId,
    magistrateId,
    magistrateReplaced,
    magistrateExit,
    electionPending,
    postElectionPhase,
    caseOrder,
    cfg,
    witnessId,
    witnessHistory,
    electionVotesState,
    policeIntel,
    hearing,
    voteHistory,
    policePending,
    lang,
    magSug,
    chronicle,
    privNotes,
  ]);
  // ══════ SALVATAGGIO, RIPRESA E NUOVA PARTITA ══════
  let cnResume = () => {
      let sv = cnOffer && cnOffer.s;
      if (!sv) {
        setCnOffer(null);
        return;
      }
      let ph0 = sv.phase,
        ph = ph0 === `magistrateReview` ? `discussion` : ph0,
        cur = Number.isInteger(sv.cursor) ? sv.cursor : 0,
        ren = {};
      sv.players.forEach((p) => {
        if (p.status === `active`) {
          let nv = (rsNames[p.id] ?? p.name).trim();
          nv && nv !== p.name && (ren[p.name] = nv);
        }
      });
      let rn = (q) => cnRename(q, ren),
        night = rn(sv.night || Mt()),
        inv = rn(Array.isArray(sv.investigationLog) ? sv.investigationLog : []);
      if (ph === `secretPass`) {
        cur = 0;
        night = Mt();
        inv = inv.filter((x) => x.round !== sv.round);
      }
      (setChronicle(rn(Array.isArray(sv.chronicle) ? sv.chronicle : [])),
        setPrivNotes(rn(Array.isArray(sv.privNotes) ? sv.privNotes : [])),
        setRsNames({}),
        setResumeRecap(ph !== `rolePass`),
        setRecapPending(
          ph !== `rolePass` ? sv.players.filter((x) => x.status === `active`).map((x) => x.id) : [],
        ),
        setMagSug(sv.magSug === void 0 ? void 0 : sv.magSug),
        setDiscReady(ph !== `discussion`),
        setPlayMs(typeof sv.playMs === `number` ? sv.playMs : 0),
        r(rn(Array.isArray(sv.names) && sv.names.length === 8 ? sv.names : kt)),
        a(
          sv.players.map((p) =>
            p.status === `active` && ren[p.name] ? { ...p, name: ren[p.name] } : p,
          ),
        ),
        s(sv.round || 1),
        l(cur),
        d(!1),
        p(night),
        h(rn(Array.isArray(sv.msgs) ? sv.msgs : [])),
        _(``),
        b(sv.votes || {}),
        ee(void 0),
        C(typeof sv.timer === `number` ? sv.timer : 300),
        ne(!1),
        w(sv.winner ?? null),
        ae(!1),
        setPendingRetaliation(sv.pendingRetaliation ?? null),
        setBossAbstentionNotice(!!sv.bossAbstentionNotice),
        setInvestigationLog(inv),
        setInterrogationLog(rn(Array.isArray(sv.interrogationLog) ? sv.interrogationLog : [])),
        setInterrogationTargetId(sv.interrogationTargetId ?? null),
        setMagistrateId(sv.magistrateId ?? null),
        setMagistrateReplaced(!!sv.magistrateReplaced),
        setMagistrateExit(sv.magistrateExit ?? null),
        setElectionPending(!!sv.electionPending),
        setPostElectionPhase(sv.postElectionPhase ?? null),
        setCaseOrder(
          Array.isArray(sv.caseOrder) &&
            sv.caseOrder.length === 6 &&
            [0, 1, 2, 3, 4, 5].every((k) => sv.caseOrder.includes(k))
            ? sv.caseOrder
            : cnShuffle6(),
        ),
        setCfg(cnCfgClean(sv.cfg)),
        setWitnessId(sv.witnessId ?? null),
        setWitnessHistory(Array.isArray(sv.witnessHistory) ? sv.witnessHistory : []),
        setPoliceIntel(Array.isArray(sv.policeIntel) ? sv.policeIntel : []),
        setPolicePending(!!sv.policePending),
        setVoteHistory(Array.isArray(sv.voteHistory) ? sv.voteHistory : []),
        setHearing(
          sv.hearing && typeof sv.hearing === `object`
            ? {
              ...HR0(),
              ...sv.hearing,
              open: !1,
              ...(ph === `discussion` && sv.hearing.targetId != null && sv.hearing.view !== `hub`
                ? { gate: `hand`, resumeRecap: !0 }
                : {}),
            }
            : HR0(),
        ),
        setElectionVotesState(sv.electionVotesState || {}),
        t(ph),
        setCnAsk(!1),
        setCnPanel(!1),
        setCnFromImport(!1),
        setCnLocalWarn(!1),
        setCnOffer(null));
    },
    cnDiscard = () => {
      (cnClear(),
        setCnAsk(!1),
        setCnPanel(!1),
        setCnFromImport(!1),
        setCnLocalWarn(!1),
        setCnOffer(null));
    },
    // ── Schermata iniziale: nuova partita / continua locale / importa ──
    cnOpenLocal = () => {
      (setRsNames({}), setCnFromImport(!1), setCnPanel(!0));
    },
    cnPanelClose = () => {
      (setCnPanel(!1), setRsNames({}));
      cnFromImport && (setCnOffer(cnLoad()), setCnFromImport(!1), setCnLocalWarn(!1));
    },
    cnStartNew = () => {
      cnOffer ? setCnNewAsk(!0) : t(`setup`);
    },
    cnConfirmNew = () => {
      (cnDiscard(), setCnNewAsk(!1), be(), t(`setup`));
    },
    cnImportFile = (ev) => {
      let f = ev.target.files && ev.target.files[0];
      ev.target.value = ``;
      if (!f) return;
      let rd = new FileReader();
      ((rd.onload = () => {
        let d = cnParse(String(rd.result || ``), !0);
        if (!d) {
          setCnImpErr(X`Il file non contiene una partita valida di Cosa Nostra.`);
          return;
        }
        (d.s.lang === `it` || d.s.lang === `en` || d.s.lang === `scn`) && setLangS(d.s.lang);
        (setCnImpErr(``),
          setCnLocalWarn(!!cnLoad()),
          setRsNames({}),
          setCnFromImport(!0),
          setCnOffer(d),
          setCnPanel(!0));
      }),
        (rd.onerror = () => setCnImpErr(X`Non è stato possibile leggere il file.`)),
        rd.readAsText(f));
    },
    // ── Pausa: esporta i progressi (foglio di condivisione del dispositivo, o download) ──
    cnExport = async () => {
      let raw = window.__cnSnap,
        d = null;
      if (!raw) {
        setXpState(`fail`);
        return;
      }
      try {
        d = JSON.parse(raw);
      } catch {}
      let dt = new Date(),
        p2 = (n) => String(n).padStart(2, `0`),
        name =
          `CosaNostra_partita_Atto${(d && d.s && d.s.round) || 1}_` +
          `${dt.getFullYear()}-${p2(dt.getMonth() + 1)}-${p2(dt.getDate())}_${p2(dt.getHours())}${p2(dt.getMinutes())}.json`,
        file = null;
      try {
        let url = URL.createObjectURL(new Blob([raw], { type: `application/json` })),
          a = document.createElement(`a`);
        ((a.href = url), (a.download = name), (a.style.display = `none`));
        (document.body.appendChild(a), a.click(), a.remove());
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        setXpState(`done`);
      } catch {
        setXpState(`fail`);
      }
    };
  let se = (e = 35) => {
      typeof navigator < `u` && `vibrate` in navigator && navigator.vibrate(e);
    },
    ce = (e) => i.find((t) => t.id === e)?.name ?? `—`,
    le = (e, t = !1) => oe.filter((n) => t || n.id !== e.id),
    E = (e, t) => {
      r((n) => n.map((n, r) => (r === e ? t : n)));
    },
    D = () => {
      if (n.some((e) => !e.trim()) || new Set(n.map((e) => e.trim().toLowerCase())).size !== 8)
        return;
      let e = Nt(Ot);
      (a(
        n.map((t, n) => ({
          id: n,
          name: t.trim(),
          role: e[n],
          status: `active`,
          bondId: null,
          blackmail: null,
        })),
      ),
        setMagistrateId(e.indexOf(`Magistrato`)),
        l(0),
        d(!1),
        t(`gameIntro`),
        se([35, 40, 35]));
    },
    ue = () => {
      if (!(!T || T.bondId === null)) {
        if ((se(), c >= i.length - 1)) {
          (l(0), d(!1), t(`roundIntro`));
          return;
        }
        (l((e) => e + 1), d(!1));
      }
    },
    // ══════ RUOLI SPECIALI: MORTE E SOSTITUZIONE DEL MAGISTRATO / POLIZIOTTO ══════
    checkMagistrateDeath = (e, rr) => {
      if (electionPending) return !1;
      let t = e.find((e) => e.id === magistrateId);
      if (!t || t.status === `active`) return !1;
      let nm = t.name,
        pk = (a) => a[Math.floor(Math.random() * a.length)],
        dead = t.status === `dead`,
        headline,
        lines;
      if (dead) {
        let cz = (rr || []).find(
          (z) => typeof z === `string` && z.startsWith(`†`) && z.includes(nm),
        );
        headline = X`Il Magistrato ${nm} è morto`;
        lines = [
          cz
            ? cz.replace(/^†/, ``)
            : pk([
                X`Il Magistrato ${nm} è stato trovato senza vita: gli inquirenti parlano di morte violenta.`,
                X`Notte di sangue in città: ${nm}, Magistrato del Tribunale, non ce l'ha fatta.`,
              ]),
          X`La città è sotto shock: il Tribunale ha perso la sua guida.`,
        ];
      } else {
        headline = X`Il Magistrato ${nm} è stato arrestato`;
        lines = [
          pk([
            X`La giuria popolare nutriva da tempo seri dubbi sull'onestà del Magistrato ${nm}: il verdetto non ha lasciato scampo e il giudice è stato portato via in manette.`,
            X`Sono state presentate prove scottanti della corruzione del Magistrato ${nm}: i sospetti della giuria popolare erano fondati e il giudice è finito in carcere.`,
            X`Dopo settimane di sospetti sulla sua onestà, nuove prove di corruzione travolgono il Magistrato ${nm}: la giuria popolare non ha più dubbi, scatta l'arresto.`,
            X`Scandalo in Tribunale: prove schiaccianti di corruzione contro il Magistrato ${nm}, arrestato davanti a tutta la città.`,
          ]),
        ];
      }
      setMagistrateExit({ kind: dead ? `dead` : `prison`, name: nm, headline, lines });
      setElectionPending(!0);
      setMagistrateReplaced(!0);
      return !0;
    },
    newBossP = i.find(
      (x) =>
        x.role === `Boss` && x.promoted !== void 0 && x.promoted === o - 1 && x.status === `active`,
    ),
    pb = (l) => {
      if (!(cfg.newBoss && cfg.justice !== `boss`)) return l;
      if (l.some((x) => x.role === `Boss` && x.status === `active`)) return l;
      let cand = l.filter((x) => x.role === `Mafioso` && x.status === `active`);
      if (!cand.length) return l;
      let nb = cand[Math.floor(Math.random() * cand.length)].id;
      return l.map((x) =>
        x.id === nb
          ? { ...x, role: `Boss`, promoted: o }
          : x.role === `Boss`
            ? { ...x, role: `Mafioso` }
            : x,
      );
    },
    // ══════ AVANZAMENTO TRA LE FASI ══════
    goNext = (e, n = !1) => {
      n || electionPending
        ? (setPostElectionPhase(e),
          setElectionVotesState({}),
          l(0),
          d(!1),
          ee(void 0),
          t(`magistrateElectionNews`))
        : t(e);
    },
    de = () => {
      (p(Mt()), l(0), d(!1), _(``));
      let e = oe.filter((e) => e.role === `Cittadino` && e.id !== magistrateId);
      if (e.length > 0) {
        let t = e.filter((e) => !witnessHistory.includes(e.id));
        t.length === 0 && (t = e);
        let n = t[Math.floor(Math.random() * t.length)];
        (setWitnessId(n.id), setWitnessHistory((e) => [...e, n.id]));
      } else setWitnessId(null);
      t(`secretPass`);
    },
    retOpts = () =>
      pendingRetaliation
        ? i.filter(
            (x) =>
              (x.id === pendingRetaliation.disobedientId || x.id === pendingRetaliation.bondId) &&
              x.status === `active`,
          )
        : [],
    retOk = () =>
      noBoss ||
      !pendingRetaliation ||
      retOpts().length === 0 ||
      (f.retaliationTargetId !== null &&
        (mafCnt < 2 || f.bonusMode !== null) &&
        ((mafCnt >= 2 && f.bonusMode !== `boss`) || f.retaliationSign != null)),
    policeInfo = (nf, polId) => {
      let mg = oe.find((x) => x.id === magistrateId && x.id !== polId),
        cands = [],
        add = (id, tag) => {
          if (id == null || !oe.some((x) => x.id === id)) return;
          let c = cands.find((x) => x.id === id);
          c ? c.tags.push(tag) : cands.push({ id, tags: [tag] });
        };
      (mg && add(mg.id, `mag`),
        mg ? add(nf.policeSuggestionId, `sug`) : add(nf.policeProtectId, `free`),
        add(nf.witnessTipLate ? null : nf.witnessTipId, `tip`));
      let sel =
        cands.length <= 2
          ? cands.map((c) => c.id)
          : (nf.policeSel || []).filter((id) => cands.some((c) => c.id === id)).slice(0, 2);
      return { mg, cands, sel };
    },
    fe = (t) => {
      if (e === `secretPass`) {
        let policeAlive = oe.some((e) => polSeat(e) && e.id !== magistrateId),
          magOk = t.id !== magistrateId || !policeAlive || f.policeSuggestionId !== null;
        let susOk = t.id === magistrateId || f.suspicions[t.id] !== void 0;
        if (t.role === `Boss`) {
          let ba =
            !bossAlone ||
            (f.mafiaAction === `attacco`
              ? f.mafiaSign !== null
              : f.mafiaAction === `ricatto` && f.demandedVoteId !== null);
          return f.bossTargetId !== null && ba && retOk() && magOk && susOk;
        }
        if (t.role === `Mafioso`) {
          if (noBoss) return magOk && susOk;
          let mo,
            bOn =
              pendingRetaliation &&
              retOpts().length > 0 &&
              mafCnt >= 2 &&
              f.bonusMode === `scagnozzi` &&
              f.retaliationTargetId !== null,
            fm = so.find((x) => x.role === `Mafioso`);
          if (bOn && f.bonusExecutorId === t.id) mo = f.retaliationSign != null;
          else if (bOn && fm && fm.id === t.id && f.bonusExecutorId === null) mo = !1;
          else if (f.mafiaExecutorId === t.id) {
            if (f.mafiaAction === `attacco`) mo = f.mafiaSign !== null;
            else if (f.mafiaAction === `ricatto`) mo = f.demandedVoteId !== null;
            else mo = !0;
          } else
            mo =
              f.mafiaExecutorId === null
                ? f.mafiaAbstentions[t.id] === !0
                : f.mafiaAction !== `attacco` ||
                  f.mafiaSign !== `rivoltella` ||
                  (f.mafiaJoin[t.id] === !0 ? f.mafiaSign2 !== null : f.mafiaJoin[t.id] === !1);
          return mo && magOk && susOk;
        }
        return t.role === `Poliziotto`
          ? ((pi) =>
              (pi.mg || f.policeProtectId !== null) &&
              pi.sel.length === Math.min(2, pi.cands.length) &&
              pi.sel.every((id) => f.policeSigns && f.policeSigns[id] != null))(
              policeInfo(f, t.id),
            ) &&
              magOk &&
              susOk
          : (t.id === magistrateId || f.suspicions[t.id] !== void 0) && magOk;
      }
      return !0;
    },
    pe = () => {
      if (!(!T || !fe(T))) {
        T.id === witnessId &&
          (() => {
            let wn = { title: witnessTitle(), text: witnessMsg() };
            p((n) => ({ ...n, witnessNote: wn }));
            setPrivNotes((l) => [...l, { pid: T.id, r: o, title: wn.title, text: wn.text }]);
          })();
        if ((se(), c >= so.length - 1)) {
          (l(0), d(!1), _(``), me(f));
          return;
        }
        (l((e) => e + 1), d(!1), _(``));
      }
    },
    me = (e) => {
      let n = i.map((e) => ({ ...e })),
        r = [],
        intel = null,
        blkIdx = -1;
      let att = (tg, exId, sg, jm, sg2) => {
        let t = n.find((x) => x.id === tg),
          pol = n.find((x) => x.role === `Poliziotto` && x.status === `active`),
          ps = null,
          rnd = () => MS[Math.floor(Math.random() * MS.length)],
          rndP = () => PS[Math.floor(Math.random() * PS.length)],
          pick = (l) => l[Math.floor(Math.random() * l.length)];
        if (pol) {
          let pi = policeInfo(e, pol.id);
          pi.sel.includes(tg) && (ps = (e.policeSigns && e.policeSigns[tg]) ?? rndP());
        }
        if (t) {
          let kill = (id) => {
              let x = n.find((y) => y.id === id);
              x && (x.status = `dead`);
            },
            arr = (id) => {
              let x = n.find((y) => y.id === id);
              x && (x.status = `prison`);
            },
            T = t.name,
            P = pol ? pol.name : ``,
            A = (id) => ce(id),
            dth = (nm, sg) =>
              pick(
                {
                  rivoltella: [
                    X`†Trovato morto in casa ${nm}: freddato a colpi di pistola.`,
                    X`†Agguato nella notte: ${nm} crivellato di colpi sotto casa.`,
                    X`†Spari nel buio: ${nm} ucciso, i vicini parlano di un'esecuzione.`,
                    X`†Esecuzione in strada: ${nm} cade sotto i colpi di un sicario.`,
                  ],
                  tritolo: [
                    X`†Autobomba nella notte: ${nm} muore nell'esplosione.`,
                    X`†Boato in città: ${nm} perde la vita, la sua auto è saltata in aria.`,
                    X`†Esplosione in casa di ${nm}: il corpo è stato trovato tra le macerie.`,
                    X`†Attentato dinamitardo: ${nm} non sopravvive alla deflagrazione.`,
                  ],
                  veleno: [
                    X`†Trovato morto in casa ${nm}: la scientifica parla di avvelenamento.`,
                    X`†Morte sospetta di ${nm}: il medico legale conferma l'avvelenamento.`,
                    X`†Cena fatale per ${nm}: nel piatto tracce di veleno.`,
                    X`†${nm} stroncato da un malore improvviso: l'autopsia rivela il veleno.`,
                  ],
                }[sg] || [X`†${nm} è stato eliminato durante la notte.`],
              ),
            pdt = (nm, sg) =>
              pick(
                {
                  rivoltella: [
                    X`†Conflitto a fuoco nella notte: cade l'agente ${nm}.`,
                    X`†Sparatoria con i sicari: ucciso il poliziotto ${nm}.`,
                    X`†Il poliziotto ${nm} muore sotto i colpi dei sicari.`,
                  ],
                  tritolo: [
                    X`†Autobomba contro la pattuglia: muore l'agente ${nm}.`,
                    X`†Esplosione contro l'auto di servizio: perde la vita il poliziotto ${nm}.`,
                  ],
                  veleno: [X`†Il poliziotto ${nm} stroncato da un veleno: aperta un'inchiesta.`],
                }[sg] || [X`†${nm} è stato eliminato nello scontro.`],
              );
          let ARR_MSG = (v) => ({
                  rivoltella: [
                    X`Imboscata contro l'agente ${P} finita male: ${A(v)} fermato con la pistola in pugno, il poliziotto è salvo.`,
                    X`Sparatoria sventata davanti alla casa dell'agente ${P}: ${A(v)} ammanettato sul posto.`,
                    X`I sicari tendono un agguato a ${P}, ma i colleghi lo coprono: in manette ${A(v)}.`,
                  ],
                  tritolo: [
                    X`Ordigno sotto l'auto dell'agente ${P}: sorpreso ${A(v)} mentre lo piazzava, finisce in manette.`,
                    X`Attentato fallito contro il poliziotto ${P}: ${A(v)} arrestato con del tritolo addosso.`,
                    X`Bomba disinnescata davanti alla questura: ${A(v)} fermato, l'agente ${P} è salvo.`,
                  ],
                  veleno: [
                    X`Veleno nel caffè dell'agente ${P}: ${A(v)} arrestato con la fiala in tasca.`,
                    X`${A(v)} fermato mentre manometteva la mensa della questura: l'agente ${P} è salvo.`,
                    X`Tentato avvelenamento del poliziotto ${P}: ${A(v)} in manette, trovato il veleno.`,
                  ],
                }),
            SAFE_MSG = {
                  rivoltella: [
                    X`Agguato contro l'agente ${P}: il poliziotto fiuta la trappola e cambia strada, nessuna vittima.`,
                    X`Spari nella notte contro ${P}, ma l'agente aveva scoperto l'imboscata e non era in casa: illeso.`,
                  ],
                  tritolo: [
                    X`Allarme in questura: l'agente ${P} scopre l'ordigno prima dell'esplosione, nessuna vittima.`,
                    X`Autobomba contro ${P}: il poliziotto la nota in tempo e dà l'allarme, nessun ferito.`,
                  ],
                  veleno: [
                    X`L'agente ${P} nota qualcosa di strano nel piatto e non lo tocca: veleno scoperto, nessuna vittima.`,
                    X`Tentato avvelenamento del poliziotto ${P}: l'agente se ne accorge in tempo ed esce illeso.`,
                  ],
                };
          if (pol && t.id === pol.id) {
            let sgn = sg ?? rnd(),
              roll = Math.random(),
              atkIds = [
                exId,
                ...Object.entries(jm || {})
                  .filter((x) => x[1] === !0)
                  .map((x) => Number(x[0])),
              ],
              mafs = n.filter((x) => x.role === `Mafioso` && x.status === `active`),
              inv = mafs.filter((x) => atkIds.includes(x.id)),
              pool = inv.length
                ? inv
                : mafs.length
                  ? mafs
                  : n.filter((x) => x.id === exId && x.status === `active`);
            if (roll < 0.5) {
              (kill(t.id), r.push(pdt(P, sgn)));
            } else if (roll < 0.75 && pool.length) {
              let v = pick(pool).id;
              (arr(v),
                r.push(
                  pick(
                    ARR_MSG(v)[sgn] || [X`Attacco al poliziotto ${P} sventato: ${A(v)} arrestato.`],
                  ),
                ));
            } else {
              r.push(
                pick(
                  SAFE_MSG[sgn] || [X`L'agente ${P} scopre l'attacco in tempo ed esce illeso.`],
                ),
              );
            }
            return;
          }
          if (!pol || ps === null) {
            (kill(t.id), r.push(dth(T, sg ?? rnd())));
          } else {
            let atts = [{ id: exId, sign: sg ?? rnd() }],
              jn = Object.entries(jm || {}).find((x) => x[1] === !0);
            jn && atts.push({ id: Number(jn[0]), sign: sg2 ?? rnd() });
            let self = t.id === pol.id,
              pd = (g) => (self ? pdt(P, g) : X`${pdt(P, g)} Il bersaglio, ${T}, ne esce illeso.`);
            if (ps === `pattugliamento`) {
              if (atts.some((x) => x.sign === `veleno`)) {
                (kill(t.id), r.push(dth(T, `veleno`)));
              } else if (atts.some((x) => x.sign === `tritolo`)) {
                let o = pick([1, 2, 3]);
                if (o === 1) {
                  (kill(pol.id), r.push(pd(`tritolo`)));
                } else if (o === 2) {
                  r.push(
                    pick([
                      X`Allarme bomba: la pattuglia disinnesca un ordigno destinato a ${T}. Nessuna vittima.`,
                      X`Ordigno scoperto in tempo dalla pattuglia: ${T} è salvo, nessuna vittima.`,
                    ]),
                  );
                } else {
                  let tr = pick(atts.filter((x) => x.sign === `tritolo`));
                  ((intel = tr.id),
                    r.push(
                      pick([
                        X`Attentato dinamitardo contro ${T}: la pattuglia coglie un attentatore in flagrante. Nessuna vittima.`,
                        X`Bomba piazzata contro ${T}: sorpreso sul fatto un attentatore, la pattuglia evita la strage.`,
                      ]),
                    ));
                }
              } else {
                let o = pick([1, 2, 3]);
                if (atts.length === 1) {
                  if (o === 1) {
                    (kill(pol.id), r.push(pd(`rivoltella`)));
                  } else if (o === 2) {
                    r.push(
                      pick([
                        X`Agguato sventato: la pattuglia mette in fuga i sicari. ${T} è salvo, nessuna vittima.`,
                        X`Spari nella notte contro ${T}, ma la pattuglia interviene in tempo: nessuna vittima.`,
                      ]),
                    );
                  } else {
                    (arr(atts[0].id),
                      r.push(
                        X`Blitz della polizia: ${A(atts[0].id)} fermato con una pistola addosso. Sventato un agguato contro ${T}.`,
                      ));
                  }
                } else {
                  if (o === 1) {
                    (kill(pol.id), r.push(pd(`rivoltella`)));
                  } else if (o === 2) {
                    (kill(t.id),
                      kill(pol.id),
                      r.push(
                        self
                          ? pdt(P, `rivoltella`)
                          : X`†Strage nella notte: a colpi di pistola muoiono ${T} e l'agente ${P}.`,
                      ));
                  } else {
                    let v = pick(atts.map((x) => x.id));
                    (kill(t.id),
                      arr(v),
                      r.push(
                        X`${dth(T, `rivoltella`)} Nello scontro con la scorta è stato fermato anche ${A(v)}, armato di pistola.`,
                      ));
                  }
                }
              }
            } else {
              let hit = atts.filter((x) =>
                ps === `giubbotto` ? x.sign !== `rivoltella` : x.sign === `rivoltella`,
              );
              if (hit.length > 0) {
                (kill(t.id), r.push(dth(T, pick(hit).sign)));
              } else if (ps === `cane` && Math.random() < 0.35) {
                let cp = pick(atts);
                (arr(cp.id),
                  r.push(
                    cp.sign === `tritolo`
                      ? pick([
                          X`Il cane cinofilo fiuta del tritolo nell'auto di ${A(cp.id)}: arrestato. Sventato un attentato contro ${T}.`,
                          X`Cane poliziotto scopre esplosivo nel bagagliaio di ${A(cp.id)}: in manette, ${T} è salvo.`,
                        ])
                      : pick([
                          X`Il cane cinofilo fiuta una fiala di veleno addosso a ${A(cp.id)}: arrestato. Salvo ${T}.`,
                          X`${A(cp.id)} arrestato: portava con sé del veleno. Il cane cinofilo ha sventato l'attentato contro ${T}.`,
                        ]),
                  ));
              } else {
                let g0 = pick(atts).sign;
                r.push(
                  ps === `giubbotto`
                    ? X`Colpi di pistola contro ${T}, ma il giubbotto antiproiettile lo salva: nessuna vittima.`
                    : g0 === `tritolo`
                      ? X`Ordigno individuato dalla scorta: ${T} è salvo, nessuna vittima.`
                      : X`Cibo avvelenato scoperto in tempo dalla scorta: ${T} è salvo, nessuna vittima.`,
                );
              }
            }
          }
        }
      };
      // Punizione del Boss: avviene prima di ogni altra azione e ignora qualsiasi protezione.
      let pun = n.find(
          (x) => x.id === e.bossPunishId && x.role === `Mafioso` && x.status === `active`,
        ),
        act = e.mafiaAction,
        exec = e.mafiaExecutorId,
        sign = e.mafiaSign,
        join = { ...e.mafiaJoin },
        sign2 = e.mafiaSign2;
      if (pun) {
        pun.status = `dead`;
        r.push(
          X`†Freddato ${pun.name}. Gli inquirenti concludono che si tratti di un Regolamento dei conti all'interno della mafia.`,
        );
        delete join[pun.id];
        if (exec === pun.id) {
          // chi e' morto non agisce: subentra l'eventuale complice, altrimenti l'azione salta
          let other = Object.keys(join).find((id) => join[id] === !0);
          if (act === `attacco` && other !== void 0)
            ((exec = Number(other)), (sign = sign2), (join = {}));
          else act = `annullata`;
        }
      }
      act === `attacco` &&
        e.bossTargetId !== null &&
        att(e.bossTargetId, exec, sign, join, sign2);
      (act === `ricatto` &&
        e.bossTargetId !== null &&
        e.demandedVoteId !== null &&
        ((n = n.map((t) =>
          t.id === e.bossTargetId
            ? {
                ...t,
                wasBlackmailed: !0,
                blackmail: { demandedTargetId: e.demandedVoteId, round: o },
              }
            : t,
        )),
        (r.push(
          pun
            ? X`Notte di tensione: un'ombra di minaccia sulla città.`
            : [
                X`Nessuna vittima, ma la città non dorme sonni tranquilli.`,
                X`Notte senza sangue, ma in piazza si respira un'aria pesante.`,
              ][Math.floor(Math.random() * 2)],
        ),
        (blkIdx = r.length - 1))),
        e.mafiaAction === null && !pun
          ? r.push(X`Notte di calma piatta: nessun fatto di cronaca nera.`)
          : r.length === 0 && r.push(X`Nessuna vittima nella notte: la cronaca nera tace.`),
        intel !== null && setPoliceIntel((l) => [...l, { round: o, id: intel }]),
        pendingRetaliation &&
          e.retaliationTargetId !== null &&
          (() => {
            let bt = n.find((x) => x.id === e.retaliationTargetId);
            if (!bt || bt.status !== `active`) return;
            let bx =
              e.bonusMode === `scagnozzi` &&
              e.bonusExecutorId !== null &&
              e.bonusExecutorId !== pun?.id
                ? e.bonusExecutorId
                : n.find((x) => x.role === `Boss`)?.id;
            let nb0 = n.filter((x) => x.status !== `active`).length;
            att(e.retaliationTargetId, bx, e.retaliationSign, {}, null);
            blkIdx >= 0 &&
              n.filter((x) => x.status !== `active`).length > nb0 &&
              (r[blkIdx] = X`Notte di tensione: un'ombra di minaccia sulla città.`);
          })(),
        setPendingRetaliation(null),
        setBossAbstentionNotice(!noBoss && e.mafiaAction === null));
      let s = Object.values(e.suspicions)
          .filter((t) => t !== null)
          .reduce((e, t) => ((e[t] = (e[t] ?? 0) + 1), e), {}),
        cc = Object.entries(s).sort((e, t) => t[1] - e[1]);
      (cc.length > 0 && cc[0][1] >= 2
        ? r.push(
            X`Voci dalla piazza: un nome ricorre sulla bocca di tutti, ${ce(Number(cc[0][0]))}.`,
          )
        : r.push(X`In piazza si sussurra, ma le voci sono confuse e contraddittorie.`),
        (n = pb(n)),
        checkMagistrateDeath(n, r),
        a(n),
        h(r),
        d(!1),
        l(0),
        t(`resolution`),
        se([60, 80, 60]));
    },
    O = () => {
      let e = i.filter((e) => e.status === `active`),
        n = e.filter((e) => e.role === `Boss` || e.role === `Mafioso`).length,
        r = e.length - n;
      if (
        cfg.justice === `boss`
          ? !e.some((x) => x.role === `Boss`)
          : !e.some((x) => x.role === `Boss` || x.role === `Mafioso`)
      ) {
        (w(`Legalità`), t(`gameOver`));
        return;
      }
      if (cfg.mafia === `majority` && n > 0 && n > r) {
        (w(`Mafia`), t(`gameOver`));
        return;
      }
      if (!electionPending && !oe.some((e) => e.id === magistrateId)) {
        startDiscussion();
        return;
      }
      electionPending ? goNext(`magistrateReview`) : startDiscussion();
    },
    // ══════ TRIBUNALE, VOTO ED ELEZIONI ══════
    startDiscussion = () => {
      let mg = oe.some((z) => z.id === magistrateId);
      (C(300),
        ne(!mg),
        setDiscReady(!mg),
        setMagSug(void 0),
        setVyf(null),
        setInterrogationTargetId(null),
        setHearing(HR0()),
        d(!1),
        l(0),
        t(`discussion`));
    },
    he = () => {
      let mg = oe.some((z) => z.id === magistrateId);
      (ne(!1),
        b(mg ? { [magistrateId]: magSug === void 0 ? null : magSug } : {}),
        ee(void 0),
        setVyf(null),
        setVoterId(null),
        setPickSel(null),
        l(mg ? 1 : 0),
        d(!1),
        t(`votePass`));
    },
    ge = (e) => {
      if (!T) return;
      let t = { ...y, [T.id]: e };
      (b(t), ee(void 0), setVyf(null), se(), setVoterId(null), setPickSel(null));
      if (!oe.some((z) => z.id !== magistrateId && t[z.id] === void 0)) {
        ve(t);
        return;
      }
      d(!1);
    },
    _e = (e) => {
      if (
        cfg.justice === `boss`
          ? !e.some((x) => x.status === `active` && x.role === `Boss`)
          : !e.some((x) => x.status === `active` && (x.role === `Boss` || x.role === `Mafioso`))
      )
        return `Legalità`;
      let t = e.filter((e) => e.status === `active`),
        n = t.filter((e) => e.role === `Boss` || e.role === `Mafioso`).length,
        r = t.length - n;
      if (cfg.mafia === `majority` && n > 0 && n > r) return `Mafia`;
      return o >= 6 ? `Stallo` : null;
    },
    ve = (e) => {
      setVoteHistory((vh) => [...vh.filter((z) => z.round !== o), { round: o, votes: { ...e } }]);
      let n = Object.entries(e)
          .filter((z) => Number(z[0]) !== magistrateId)
          .map((z) => z[1])
          .reduce((e, t) => (t !== null && (e[t] = (e[t] ?? 0) + 1), e), {}),
        r = Object.entries(n).sort((e, t) => t[1] - e[1]),
        s = [],
        cc = null;
      r.length === 0
        ? s.push(X`La Giuria si è astenuta: nessun arresto.`)
        : r.length > 1 && r[0][1] === r[1][1]
          ? s.push(X`Il voto è finito in parità: nessun arresto in questo turno.`)
          : ((cc = Number(r[0][0])),
            s.push(X`${ce(cc)} è stato mandato in prigione con ${r[0][1]} voti.`));
      let u = i.map((e) => (e.id === cc ? { ...e, status: `prison` } : { ...e })),
        fd = null;
      (u.forEach((t) => {
        if (
          !fd &&
          !pendingRetaliation &&
          !(!t.blackmail || t.blackmail.round !== o) &&
          (t.id === magistrateId
            ? cc !== t.blackmail.demandedTargetId
            : typeof e[t.id] == `number` && e[t.id] !== t.blackmail.demandedTargetId)
        ) {
          let bf = t.bondId !== null ? u.find((x) => x.id === t.bondId) : null;
          fd = {
            disobedientId: t.id,
            bondId:
              bf && bf.status === `active` && bf.role !== `Boss` && bf.role !== `Mafioso`
                ? bf.id
                : null,
          };
        }
      }),
        fd && setPendingRetaliation(fd),
        (u = u.map((e) => ({ ...e, blackmail: null }))));
      u = pb(u);
      chkPol(i, u, s);
      let diedNow = checkMagistrateDeath(u, s),
        p2 = _e(u);
      (a(u),
        h(s),
        d(!1),
        l(0),
        p2
          ? (w(p2),
            ee(void 0),
            diedNow
              ? (setPostElectionPhase(`voteResult`), setElectionVotesState({}), t(`magistrateElectionNews`))
              : t(`voteResult`))
          : goNext(`voteResult`, diedNow));
    },
    ye = () => {
      (s((e) => e + 1), p(Mt()), h([]), b({}), ee(void 0), t(`roundIntro`));
    },
    chkPol = (oldP, newP, arr) => {
      let z = newP.find(
        (q) =>
          polSeat(q) &&
          q.status === `prison` &&
          oldP.find((w) => w.id === q.id)?.status === `active`,
      );
      z &&
        (arr.push(X`Scandalo in questura: arrestato il poliziotto corrotto ${z.name}.`),
        cfg.newPolice && setPolicePending(!0));
    },
    afterVerdict = () => {
      if (re) {
        t(`gameOver`);
        return;
      }
      if (
        policePending &&
        oe.some((q) => q.id === magistrateId) &&
        oe.some((q) => q.id !== magistrateId)
      ) {
        (l(0), d(!1), ee(void 0), t(`policeElectionPass`));
      } else {
        (setPolicePending(!1), ye());
      }
    },
    confirmPolice = (id) => {
      if (typeof id !== `number`) return;
      let pl = i.find((q) => q.id === id);
      if (!pl) return;
      let maf = pl.role === `Boss` || pl.role === `Mafioso`;
      (a(
        i.map((q) =>
          q.id === id
            ? maf
              ? { ...q, corruptPolice: !0, policeSince: o }
              : { ...q, role: `Poliziotto`, policeSince: o }
            : q,
        ),
      ),
        setPolicePending(!1),
        h([
          X`Il Magistrato ha scelto in segreto il nuovo Poliziotto: la sua identità resta riservata.`,
        ]),
        ee(void 0),
        d(!1),
        l(0),
        se(),
        t(`policeElectionResult`));
    },
    castElectionVote = (n) => {
      if (!T) return;
      let r = { ...electionVotesState, [T.id]: n };
      if ((setElectionVotesState(r), ee(void 0), se(), c >= oe.length - 1)) {
        resolveElectionWith(r);
        return;
      }
      (l((e) => e + 1), d(!1));
    },
    resolveElectionWith = (e) => {
      let n = Object.values(e).reduce((e, t) => (t != null && (e[t] = (e[t] ?? 0) + 1), e), {}),
        r = Object.entries(n).sort((e, t) => t[1] - e[1]),
        s = r.length > 0 ? Number(r[0][0]) : null;
      if (s === null) {
        let e = oe;
        s = e.length > 0 ? e[Math.floor(Math.random() * e.length)].id : magistrateId;
      }
      let elp = i.find((x) => x.id === s),
        elWin = cfg.mafia === `elect` && elp && (elp.role === `Boss` || elp.role === `Mafioso`),
        winMsg = elWin ? [X`Un uomo della Mafia è il nuovo Magistrato: la giustizia ha perso.`] : [];
      elWin && w(`Mafia`);
      (setMagistrateId(s),
        h((pm) =>
          postElectionPhase === `voteResult`
            ? [...pm, X`La comunità ha eletto ${ce(s)} come nuovo Magistrato.`, ...winMsg]
            : [X`La comunità ha eletto ${ce(s)} come nuovo Magistrato.`, ...winMsg],
        ),
        setElectionPending(!1),
        p((n0) => ({ ...n0, bossMsgElect: null })),
        d(!1),
        l(0),
        t(`magistrateElectionResult`));
    },
    be = () => {
      (t(`welcome`),
        setPlayMs(0),
        r(kt),
        a([]),
        s(1),
        p(Mt()),
        b({}),
        ee(void 0),
        h([]),
        w(null),
        ae(!1),
        setPendingRetaliation(null),
        setBossAbstentionNotice(!1),
        setInvestigationLog([]),
        setInterrogationLog([]),
        setInterrogationTargetId(null),
        setMagistrateId(null),
        setMagistrateReplaced(!1),
        setMagistrateExit(null),
        setElectionPending(!1),
        setPostElectionPhase(null),
        setCaseOrder(cnShuffle6()),
        setElectionVotesState({}),
        setWitnessId(null),
        setWitnessHistory([]),
        setPoliceIntel([]),
        setHearing(HR0()),
        setVoteHistory([]),
        setPolicePending(!1),
        setChronicle([]),
        setPrivNotes([]),
        setResumeRecap(!1),
        setRecapPending([]),
        setRsNames({}),
        setSuspendAsk(!1),
        setRecapOpen(!1));
    },
    xe = () => {
      if (e === `welcome`) return null;
      if (e === `setup` || e === `gameIntro`)
        return (0, j.jsxs)(`header`, {
          className: `app-header`,
          children: [
            (0, j.jsx)(CnLogo, {}),
            (0, j.jsxs)(`div`, {
              className: `header-actions`,
              children: [
                (0, j.jsx)(`button`, {
                  className: `text-button`,
                  onClick: () => ae(!0),
                  children: X`Regole 2.0`,
                }),
                (0, j.jsx)(CnFullscreenButton, {}),
              ],
            }),
          ],
        });
      let PH = {
          rolePass: X`Distribuzione ruoli`,
          roundIntro: X`Apertura`,
          secretPass: X`Azioni segrete`,
          resolution: X`Esito della notte`,
          magistrateElectionNews: X`Annuncio pubblico`,
          magistrateElectionPass: X`Elezione del Magistrato`,
          magistrateElectionResult: X`Esito elezione`,
          policeElectionPass: X`Nomina del Poliziotto`,
          policeElectionResult: X`Nuovo Poliziotto`,
          magistrateReview: X`Fascicolo del Magistrato`,
          discussion: X`Udienza`,
          votePass: X`Votazione`,
          voteResult: X`Verdetto`,
          gameOver: X`Fine partita`,
        },
        tm = Math.floor(playMs / 60000),
        hh = Math.floor(tm / 60),
        mm = String(tm % 60).padStart(2, `0`);
      return (0, j.jsxs)(`header`, {
        className: `app-header game-header`,
        children: [
          (0, j.jsx)(CnLogo, {}),
          (0, j.jsx)(`div`, {
            className: `game-status`,
            children: X`Atto ${o} - ${PH[e] || e} - ${oe.length} in gioco`,
          }),
          (0, j.jsxs)(`div`, {
            className: `header-actions`,
            children: [
              (0, j.jsx)(CnFullscreenButton, {}),
              e !== `gameOver` &&
                (0, j.jsx)(`button`, {
                  className: `text-button pause-button`,
                  onClick: () => {
                    (ne(!1), setPauseView(`menu`), setXpState(`idle`), setSuspendAsk(!0));
                  },
                  "aria-label": X`Pausa`,
                  title: X`Pausa`,
                  children: (0, j.jsx)(CnPause, { size: 22 }),
                }),
            ],
          }),
        ],
      });
    },
    Se = () =>
      (0, j.jsxs)(`main`, {
        className: `welcome-page page-enter`,
        children: [
          (0, j.jsxs)(`section`, {
            className: `hero-panel`,
            children: [
              (0, j.jsx)(CnTitle, {}),
              (0, j.jsx)(`p`, {
                className: `hero-story`,
                style: { whiteSpace: `pre-line` },
                children: X`Benvenuti o bentornati in Sicilia. In questa città pochi sanno davvero se chi mente lo fa per mestiere o perché ha paura delle conseguenze di ciò che dirà. C'è poi chi, da buon siciliano, continua a dire «Nun sacciu nenti». Vesti i panni del Magistrato che conduce le indagini o quelli del Boss che nell'ombra muove i suoi scagnozzi.\nTrionferà la giustizia o la città si piegherà ai ricatti della Mafia?\nChe il migliore dica: «Questa partita è stata 'Cosa Nostra!'»`,
              }),
              (0, j.jsxs)(`p`, {
                className: `hero-copy`,
                children: [
                  (0, j.jsx)(`strong`, {
                    style: { display: `block`, marginBottom: `6px`, fontSize: `1.15em` },
                    children: X`Nessuno conduce, tutti giocano.`,
                  }),
                  X`Un solo smartphone custodisce ruoli, azioni e verdetti. Passalo di mano senza chiudere gli occhi. Scegliete un giocatore che leggerà gli eventi comuni e il Magistrato conduce l'udienza pubblica. Tutto il resto lo sceglierete in silenzio, quando il telefono verrà passato a voi.`,
                ],
              }),
              (0, j.jsxs)(`div`, {
                className: `hero-actions cn-start`,
                children: [
                  (0, j.jsx)(`button`, {
                    className: `dark-action`,
                    style: { marginTop: 0 },
                    onClick: () => ae(!0),
                    children: X`Scopri il nuovo ritmo`,
                  }),
                  (0, j.jsxs)(`button`, {
                    className: `primary-action`,
                    onClick: cnStartNew,
                    children: [X`Nuova partita`, (0, j.jsx)(A, { size: 20 })],
                  }),
                  cnOffer &&
                    (0, j.jsx)(`button`, {
                      className: `primary-action blue-action`,
                      onClick: cnOpenLocal,
                      children: X`Continua partita locale`,
                    }),
                  (0, j.jsxs)(`button`, {
                    className: `secondary-action`,
                    onClick: () => {
                      (setCnImpErr(``), cnFileRef.current && cnFileRef.current.click());
                    },
                    children: [(0, j.jsx)(CnDownload, { size: 18 }), X`Importa progressi di una partita estera`],
                  }),
                  cnImpErr &&
                    (0, j.jsx)(`p`, {
                      className: `form-warning`,
                      style: { margin: 0 },
                      children: cnImpErr,
                    }),
                  (0, j.jsx)(`input`, {
                    ref: cnFileRef,
                    type: `file`,
                    accept: `.json,.txt,application/json,text/plain`,
                    style: { display: `none` },
                    onChange: cnImportFile,
                  }),
                ],
              }),
            ],
          }),
          (0, j.jsxs)(`section`, {
            className: `promise-strip`,
            "aria-label": X`Caratteristiche del prototipo`,
            children: [
              (0, j.jsxs)(`div`, {
                children: [
                  (0, j.jsx)(vt, { size: 20 }),
                  (0, j.jsx)(`strong`, { children: X`Occhi aperti` }),
                  (0, j.jsx)(`span`, { children: X`Il display protegge i segreti.` }),
                ],
              }),
              (0, j.jsxs)(`div`, {
                children: [
                  (0, j.jsx)(bt, { size: 20 }),
                  (0, j.jsx)(`strong`, { children: X`Un solo giro` }),
                  (0, j.jsx)(`span`, {
                    children: X`Tutti agiscono nello stesso passaggio, ognuno con una scelta vera.`,
                  }),
                ],
              }),
              (0, j.jsxs)(`div`, {
                children: [
                  (0, j.jsx)(ht, { size: 20 }),
                  (0, j.jsx)(`strong`, { children: X`Verdetti automatici` }),
                  (0, j.jsx)(`span`, { children: X`Niente appunti o calcoli.` }),
                ],
              }),
            ],
          }),
        ],
      }),
    cfgGroup = (title, hint, opts, multi, note) =>
      (0, j.jsxs)(`fieldset`, {
        className: `choice-fieldset`,
        style: { marginTop: `26px` },
        children: [
          (0, j.jsx)(`legend`, { children: title }),
          (0, j.jsx)(`p`, { className: `action-help`, style: { margin: `0 0 10px` }, children: hint }),
          (0, j.jsx)(`div`, {
            className: `cfg-list`,
            role: multi ? `group` : `radiogroup`,
            children: opts.map((o, k) =>
              (0, j.jsx)(
                `button`,
                {
                  type: `button`,
                  role: multi ? `checkbox` : `radio`,
                  "aria-checked": !!o[0],
                  disabled: !!o[3],
                  className: `cfg-opt${multi ? ` check` : ``}`,
                  onClick: o[1],
                  children: o[2],
                },
                k,
              ),
            ),
          }),
          note && (0, j.jsx)(`p`, { className: `action-help`, style: { margin: `8px 0 0` }, children: note }),
        ],
      }),
    introPage = () =>
      (0, j.jsx)(`main`, {
        className: `welcome-page page-enter`,
        children: (0, j.jsxs)(`section`, {
          className: `hero-panel`,
          children: [
            (0, j.jsx)(CnTitle, {}),
            (0, j.jsxs)(`div`, {
              className: `hero-copy`,
              style: { display: `grid`, gap: `12px` },
              children: [
                (0, j.jsx)(`strong`, { style: { fontSize: `1.2em` }, children: X`La partita sta per cominciare.` }),
                (0, j.jsx)(`span`, { children: X`Ora vi verrà chiesto di passare il dispositivo a ciascuno dei giocatori.` }),
                (0, j.jsx)(`span`, {
                  children: X`Vi verrà indicato il vostro obiettivo per la partita e vi verrà chiesto di indicare in segreto un giocatore a voi affine (selezionate un vostro familiare o il migliore amico che è ora in gioco con voi).`,
                }),
                (0, j.jsx)(`span`, {
                  children: X`Dopo questa fase iniziale avrete fino a 6 Atti di gioco per raggiungere il vostro obiettivo.`,
                }),
                (0, j.jsx)(`span`, { children: X`Ogni Atto è diviso in 3 fasi:` }),
              ],
            }),
            (0, j.jsxs)(`div`, {
              className: `intro-phases`,
              children: [
                (0, j.jsxs)(`div`, {
                  className: `intro-phase mafia`,
                  children: [
                    (0, j.jsx)(`strong`, { children: X`Segreta` }),
                    (0, j.jsx)(`span`, {
                      children: X`La Mafia lavora all'ombra, le Autorità si organizzano per scortare il possibile bersaglio della mafia e la cittadinanza può segnalare sospetti e indiscrezioni.`,
                    }),
                  ],
                }),
                (0, j.jsxs)(`div`, {
                  className: `intro-phase law`,
                  children: [
                    (0, j.jsx)(`strong`, { children: X`Tribunale` }),
                    (0, j.jsx)(`span`, {
                      children: X`Il Magistrato conduce l'indagine per cercare di scoprire i volti della malavita. I cittadini potranno deporre volontariamente le loro testimonianze ed altri saranno interrogati a scelta del Magistrato.`,
                    }),
                  ],
                }),
                (0, j.jsxs)(`div`, {
                  className: `intro-phase city`,
                  children: [
                    (0, j.jsx)(`strong`, { children: X`Giuria` }),
                    (0, j.jsx)(`span`, {
                      children: X`Dopo che il Magistrato avrà segnalato il più sospetto alla luce delle indagini, la cittadinanza voterà chi mandare in prigione.`,
                    }),
                  ],
                }),
              ],
            }),
            (0, j.jsx)(`p`, {
              className: `action-help`,
              style: { margin: `0 0 22px` },
              children: X`Questo è quanto: leggete bene e seguite le indicazioni che trovate scritte nel dispositivo. Buon divertimento e che vinca il migliore!`,
            }),
            (0, j.jsxs)(`button`, {
              className: `primary-action`,
              onClick: () => {
                (t(`rolePass`), se());
              },
              children: [L(`introGo`), ` `, (0, j.jsx)(A, { size: 20 })],
            }),
          ],
        }),
      }),
    Ce = () => {
      let e = n.some((e) => !e.trim()) || new Set(n.map((e) => e.trim().toLowerCase())).size !== 8;
      return (0, j.jsxs)(`main`, {
        className: `content-page page-enter`,
        children: [
          (0, j.jsxs)(`div`, {
            className: `section-heading`,
            children: [
              (0, j.jsx)(`p`, { className: `eyebrow`, children: X`DOSSIER 01` }),
              (0, j.jsx)(`h1`, { children: X`Chi siede al tavolo?` }),
              (0, j.jsx)(`p`, {
                children: X`Questo primo prototipo è bilanciato per 8 giocatori. Chi avvia l’app è compreso.`,
              }),
            ],
          }),
          (0, j.jsx)(`h2`, { className: `cfg-title`, children: X`Scegli la lingua` }),
          (0, j.jsxs)(`fieldset`, {
            className: `choice-fieldset`,
            style: { marginTop: `14px` },
            children: [
              (0, j.jsx)(`legend`, {
                style: { position: `absolute`, width: `1px`, height: `1px`, overflow: `hidden`, clip: `rect(0 0 0 0)` },
                children: `Lingua · Language`,
              }),
              (0, j.jsxs)(`div`, {
                className: `segmented`,
                style: { gridTemplateColumns: `repeat(3,minmax(0,1fr))`, marginBottom: 0 },
                children: [
                  (0, j.jsx)(`button`, {
                    type: `button`,
                    className: lang === `scn` ? `active` : ``,
                    onClick: () => setLang(`scn`),
                    children: `Siciliano`,
                  }),
                  (0, j.jsx)(`button`, {
                    type: `button`,
                    className: lang === `it` ? `active` : ``,
                    onClick: () => setLang(`it`),
                    children: `Italiano`,
                  }),
                  (0, j.jsx)(`button`, {
                    type: `button`,
                    className: lang === `en` ? `active` : ``,
                    onClick: () => setLang(`en`),
                    children: `English`,
                  }),
                ],
              }),
            ],
          }),
          (0, j.jsx)(`h2`, { className: `cfg-title`, children: X`Imposta il nome dei giocatori` }),
          (0, j.jsx)(`div`, {
            className: `name-grid`,
            style: { marginTop: `14px` },
            children: n.map((e, t) =>
              (0, j.jsxs)(
                `label`,
                {
                  className: `name-field`,
                  children: [
                    (0, j.jsxs)(`span`, { children: [X`Giocatore `, t + 1] }),
                    (0, j.jsx)(`input`, {
                      value: e,
                      maxLength: 18,
                      onChange: (e) => E(t, e.target.value),
                      "aria-label": X`Nome giocatore ${t + 1}`,
                    }),
                  ],
                },
                t,
              ),
            ),
          }),
          (0, j.jsx)(`h2`, {
            className: `cfg-title`,
            children: X`Configura le regole di fine partita e sostituzione ruolo`,
          }),
          cfgGroup(
            X`La giustizia trionfa`,
            X`Scegline una sola.`,
            [
              [cfg.justice === `boss`, () => setCfg((c) => ({ ...c, justice: `boss` })), X`Quando il Boss viene arrestato o muore in azione (Partita più veloce)`],
              [cfg.justice === `all`, () => setCfg((c) => ({ ...c, justice: `all` })), X`Quando l'intera mafia è dietro le sbarre`],
            ],
            !1,
          ),
          cfgGroup(
            X`La mafia domina la città`,
            X`Scegline una sola.`,
            [
              [cfg.mafia === `elect`, () => setCfg((c) => ({ ...c, mafia: `elect` })), X`Quando il Boss o un mafioso viene eletto Magistrato (Partita più veloce)`],
              [cfg.mafia === `majority`, () => setCfg((c) => ({ ...c, mafia: `majority` })), X`Quando la mafia è in maggioranza rispetto alla cittadinanza`],
            ],
            !1,
          ),
          cfgGroup(
            X`Rielezione / sostituzione`,
            X`Puoi sceglierne più di una.`,
            [
              [cfg.newPolice, () => setCfg((c) => ({ ...c, newPolice: !c.newPolice })), X`Riassegna un nuovo Poliziotto quando viene arrestato`],
              [
                cfg.newBoss && cfg.justice !== `boss`,
                () => setCfg((c) => ({ ...c, newBoss: !c.newBoss })),
                X`Riassegna un nuovo Boss tra i mafiosi quando viene arrestato`,
                cfg.justice === `boss`,
              ],
            ],
            !0,
            cfg.justice === `boss` ? X`Il nuovo Boss non serve con la prima condizione: la partita finisce quando cade il Boss.` : null,
          ),
          e &&
            (0, j.jsx)(`p`, {
              className: `form-warning`,
              children: X`Inserisci 8 nomi diversi per continuare.`,
            }),
          (0, j.jsx)(`div`, {
            className: `sticky-action`,
            children: (0, j.jsxs)(`button`, {
              className: `primary-action`,
              disabled: e,
              onClick: D,
              children: [L(`shuffle`), ` `, (0, j.jsx)(A, { size: 20 })],
            }),
          }),
        ],
      });
    },
    we = (e) => {
      if (!T) return null;
      let t = {
        dossier: [
          X`Consegna il telefono a`,
          X`Apri soltanto quando lo smartphone è nelle tue mani.`,
        ],
        azione: [
          X`È il turno segreto di`,
          X`Gli altri possono tenere gli occhi aperti, ma non devono guardare lo schermo.`,
        ],
        polizia: [
          X`Nomina riservata del Magistrato: consegna il telefono a`,
          X`Solo il Magistrato guarda lo schermo mentre sceglie il nuovo Poliziotto.`,
        ],
        voto: [
          X`La scheda elettorale è per`,
          X`Il voto è privato. Copri lo schermo mentre ricevi il telefono.`,
        ],
      }[e];
      return (0, j.jsxs)(`main`, {
        className: `privacy-page page-enter`,
        children: [
          (0, j.jsx)(`div`, { className: `privacy-icon`, children: (0, j.jsx)(xt, { size: 34 }) }),
          (0, j.jsxs)(`p`, {
            className: `eyebrow`,
            children:
              e === `polizia`
                ? X`SCHERMATA COPERTA`
                : [
                    X`SCHERMATA COPERTA · `,
                    e === `voto` && oe.some((z) => z.id === magistrateId) ? c : c + 1,
                    `/`,
                    e === `dossier`
                      ? i.length
                      : e === `azione`
                        ? so.length
                        : e === `voto` && oe.some((z) => z.id === magistrateId)
                          ? oe.length - 1
                          : oe.length,
                  ],
          }),
          (0, j.jsxs)(`h1`, {
            children: [t[0], (0, j.jsx)(`br`, {}), (0, j.jsx)(`span`, { children: T.name })],
          }),
          (0, j.jsx)(`p`, { children: t[1] }),
          (0, j.jsxs)(`button`, {
            className: `privacy-action`,
            onClick: () => {
              (d(!0), se());
            },
            children: [L(`imIt`, T.name)],
          }),
        ],
      });
    },
    Te = () => {
      if (!u) return we(`dossier`);
      if (!T) return null;
      let e = jt[T.role];
      return (0, j.jsxs)(`main`, {
        className: `private-dossier page-enter faction-${e.faction.toLowerCase().replace(`à`, `a`)}`,
        children: [
          (0, j.jsx)(`p`, { className: `eyebrow`, children: X`IL TUO DOSSIER` }),
          (0, j.jsx)(`div`, { className: `role-seal`, children: TT(e.faction) }),
          (0, j.jsx)(`h1`, { children: TT(T.role) }),
          (0, j.jsx)(`h2`, { children: e.title }),
          (0, j.jsx)(`p`, {
            className: `role-brief`,
            children: TT(e.brief)
              .split(`«Nun sacciu nenti»`)
              .join(`«${L(`susNo`)}»`),
          }),
          (0, j.jsxs)(`div`, {
            className: `objective-box`,
            children: [
              (0, j.jsx)(_t, { size: 20 }),
              (0, j.jsxs)(`span`, {
                children: [(0, j.jsx)(`strong`, { children: X`Obiettivo` }), goalOf(T.role, e.objective)],
              }),
            ],
          }),
          T.role === `Boss` &&
            (0, j.jsxs)(`div`, {
              className: `secret-result tone-red`,
              children: [
                (0, j.jsx)(Tt, { size: 20 }),
                (0, j.jsxs)(`span`, {
                  children: [
                    X`I tuoi Mafiosi sono: `,
                    (0, j.jsx)(`strong`, {
                      children: i
                        .filter((e) => e.role === `Mafioso`)
                        .map((e) => e.name)
                        .join(X` e `),
                    }),
                    `.`,
                  ],
                }),
              ],
            }),
          (T.role === `Mafioso` || T.role === `Magistrato`) &&
            reminders(T, { skipBoss: !0, witness: !1 }),
          (0, j.jsxs)(`label`, {
            className: `select-field`,
            children: [
              (0, j.jsx)(`span`, { children: X`Il tuo legame più caro` }),
              (0, j.jsxs)(`select`, {
                value: T.bondId ?? ``,
                onChange: (e) => {
                  let t = Number(e.target.value);
                  a((e) => e.map((e) => (e.id === T.id ? { ...e, bondId: t } : e)));
                },
                children: [
                  (0, j.jsx)(`option`, {
                    value: ``,
                    disabled: !0,
                    children: X`Scegli in segreto…`,
                  }),
                  i
                    .filter((e) => e.id !== T.id)
                    .map((e) => (0, j.jsx)(`option`, { value: e.id, children: e.name }, e.id)),
                ],
              }),
              (0, j.jsx)(`small`, {
                children: X`Scegli un tuo familiare o amico. Potrebbe diventare bersaglio di un ricatto o associare anche te alla malavita.`,
              }),
            ],
          }),
          (0, j.jsxs)(`button`, {
            className: `dark-action`,
            disabled: T.bondId === null,
            onClick: ue,
            children: [L(`done`) + ` `, (0, j.jsx)(A, { size: 20 })],
          }),
        ],
      });
    },
    Ee = () =>
      (0, j.jsxs)(`main`, {
        className: `round-page page-enter`,
        children: [
          (0, j.jsxs)(`p`, { className: `eyebrow`, children: [X`ATTO `, o] }),
          (0, j.jsx)(`h1`, { children: X`La città trattiene il fiato.` }),
          (0, j.jsx)(`p`, {
            children: X`Ora inizia l'unico giro segreto del turno. Ogni giocatore riceve il telefono una sola volta e compie sempre una scelta vera: nessuno passa a vuoto.`,
          }),
          (0, j.jsxs)(`div`, {
            className: `protocol-card`,
            children: [
              (0, j.jsx)(Et, { size: 22 }),
              (0, j.jsxs)(`div`, {
                children: [
                  (0, j.jsx)(`strong`, { children: X`Protocollo di privacy` }),
                  (0, j.jsx)(`span`, {
                    children: X`Guardate i volti, non il display. Il dispositivo vi dirà a chi devo essere passato.`,
                  }),
                ],
              }),
            ],
          }),
          (0, j.jsxs)(`button`, {
            className: `primary-action`,
            onClick: de,
            children: [L(`secretGo`), ` `, (0, j.jsx)(A, { size: 20 })],
          }),
        ],
      }),
    // ══════ TESTIMONE OCULARE E DOSSIER DEL MAGISTRATO ══════
    witnessKind = () => {
      let me = witnessId,
        r0 = Math.min(0.999, Math.max(0, f.witnessRoll ?? 0.5)),
        pol = oe.find((x) => x.role === `Poliziotto` && x.id !== me),
        pi = pol ? policeInfo(f, pol.id) : null,
        policeSeen =
          !!pi &&
          pi.sel.length > 0 &&
          pi.sel.every((id) => f.policeSigns && f.policeSigns[id] != null),
        mafiaSeen =
          (f.bossTargetId !== null || f.mafiaAction !== null) &&
          oe.some((x) => (x.role === `Boss` || x.role === `Mafioso`) && x.id !== me),
        kinds = [];
      (mafiaSeen && kinds.push(`mafia`), policeSeen && kinds.push(`police`));
      return kinds.length ? kinds[Math.floor(((r0 * 7919) % 1) * kinds.length)] : `none`;
    },
    witnessMsg = () => {
      let r0 = Math.min(0.999, Math.max(0, f.witnessRoll ?? 0.5)),
        me = witnessId,
        tgt = f.bossTargetId,
        ex = f.mafiaExecutorId,
        act = f.mafiaAction,
        nm = (id) => ce(id),
        home = (id) => (id === me ? X`casa tua` : X`casa di ${nm(id)}`),
        mafs = oe.filter((x) => x.role === `Mafioso`),
        exM = ex !== null && mafs.some((x) => x.id === ex) ? ex : null,
        abst = mafs.filter((x) => f.mafiaAbstentions[x.id]).map((x) => x.id),
        pk = (l) => l[Math.floor(r0 * 7919) % l.length],
        sc =
          act === `attacco` || act === `ricatto`
            ? exM
            : abst.length
              ? pk(abst)
              : mafs.length
                ? pk(mafs.map((x) => x.id))
                : null,
        tOk = tgt !== null && tgt !== me,
        v = [],
        kind = witnessKind();
      if (kind === `none`) return X`Questa notte non hai notato nulla di sospetto.`;
      if (kind === `police`) {
        let pol = oe.find((x) => x.role === `Poliziotto` && x.id !== me),
          prot = pol ? policeInfo(f, pol.id).sel : [],
          cit = prot.filter((id) => (oe.find((x) => x.id === id) || {}).role === `Cittadino`),
          pool = cit.length ? cit : prot,
          pid = pool.length ? pool[Math.floor(((r0 * 997) % 1) * pool.length)] : null;
        return pid !== null
          ? [
              X`Hai visto la polizia avvicinarsi verso ${home(pid)}.`,
              X`Una volante ha rallentato davanti a ${home(pid)}: sembrava tenere d'occhio la zona.`,
            ][Math.floor(((r0 * 13) % 1) * 2)]
          : X`Hai visto una volante della polizia pattugliare il quartiere, ma non capisci cosa stia cercando.`;
      }
      act === `attacco` &&
        tgt !== null &&
        v.push(X`Hai visto del movimento sospetto a ${home(tgt)}.`);
      act === `attacco` &&
        sc !== null &&
        v.push(X`Ti è sembrato di vedere ${nm(sc)} portare con sé uno strano sacco.`);
      if (act === `ricatto`) {
        f.demandedVoteId !== null &&
          v.push(
            X`Hai trovato uno strano bigliettino stropicciato contenente ${f.demandedVoteId === me ? X`il tuo nome` : X`il nome di ${nm(f.demandedVoteId)}`}.`,
          );
        tgt !== null &&
          v.push(X`Hai trovato in mille pezzi un bigliettino sospetto vicino a ${home(tgt)}.`);
        sc !== null &&
          v.push(
            X`Hai trovato uno strano biglietto stropicciato: non capisci cosa c'è scritto, ma ti sembra la calligrafia di ${nm(sc)}.`,
          );
      }
      tOk && v.push(X`${nm(tgt)} ti sembra più preoccupato del solito: c'è qualcosa che non va.`);
      sc !== null &&
        v.push(
          X`${nm(sc)} è finito in un brutto giro: i suoi sguardi non ti piacciono per niente.`,
        );
      tOk &&
        sc !== null &&
        v.push(X`Sta succedendo qualcosa di strano tra ${nm(tgt)} e ${nm(sc)}.`);
      act === null &&
        tgt !== null &&
        sc !== null &&
        v.push(
          X`Hai visto ${nm(sc)} andare verso ${home(tgt)}, ma poi è tornato indietro all'improvviso.`,
        );
      return v.length
        ? v[Math.floor(r0 * v.length)]
        : X`Questa notte non hai notato nulla di sospetto.`;
    },
    witnessTitle = () =>
      witnessKind() !== `mafia`
        ? X`Hai notato qualcosa di strano`
        : f.mafiaAction === `attacco`
          ? X`Hai assistito a un attentato`
          : f.mafiaAction === `ricatto`
            ? X`Hai assistito a un ricatto`
            : X`Hai notato qualcosa di strano`,
    dossierLine = (x) =>
      X`Turno ${x.round} · ${x.targetName}${x.kind === `volontario` ? X` (si è offerto volontario)` : x.kind === `interrogato` ? (x.bonus ? X` (interrogato perché citato in una testimonianza)` : X` (interrogato)`) : ``}: ${x.result}${x.cred ? (x.cred === `facolta` ? X` Si è avvalso della facoltà di non rispondere.` : X` Testimonianza ${x.cred === `veritiera` ? TT(`veritiera`) : TT(`discutibile`)}.`) : ``}${x.names && x.names.length ? X` Nomi citati: ${x.names.map((z) => ce(z)).join(`, `)}.` : ``}`,
    dossierRowText = (x) =>
      X`${x.targetName}${x.kind === `volontario` ? X` (si è offerto volontario)` : x.kind === `interrogato` ? (x.bonus ? X` (interrogato perché citato in una testimonianza)` : X` (interrogato)`) : ``}: ${x.result}${x.cred ? (x.cred === `facolta` ? X` Si è avvalso della facoltà di non rispondere.` : X` Testimonianza ${x.cred === `veritiera` ? TT(`veritiera`) : TT(`discutibile`)}.`) : ``}${x.names && x.names.length ? X` Nomi citati: ${x.names.map((z) => ce(z)).join(`, `)}.` : ``}`,
    dossierRounds = () =>
      [...new Set(investigationLog.map((x) => x.round))].sort((a, b) => a - b),
    dossierSummary = () =>
      investigationLog.length > 0
        ? (0, j.jsx)(`div`, {
            children: dossierRounds().map((r) =>
              (0, j.jsxs)(
                `div`,
                {
                  children: [
                    (0, j.jsx)(`p`, {
                      style: {
                        margin: `14px 0 6px`,
                        fontFamily: `var(--font-condensed)`,
                        letterSpacing: `.12em`,
                        textTransform: `uppercase`,
                        fontSize: `.78rem`,
                        fontWeight: 700,
                        opacity: 0.8,
                      },
                      children: X`Atto ${r}`,
                    }),
                    (0, j.jsx)(`div`, {
                      className: `event-stack`,
                      children: investigationLog
                        .filter((x) => x.round === r)
                        .map((x, k) =>
                          (0, j.jsxs)(
                            `div`,
                            {
                              className: `event-row`,
                              children: [
                                (0, j.jsx)(vt, { size: 18 }),
                                (0, j.jsx)(`p`, { children: dossierRowText(x) }),
                              ],
                            },
                            `dos-${r}-${k}`,
                          ),
                        ),
                    }),
                  ],
                },
                `dosr-${r}`,
              ),
            ),
          })
        : (0, j.jsx)(`p`, {
            className: `action-help`,
            children: X`Nessun fascicolo aperto finora.`,
          }),
    dossierBrief = () => {
      if (!investigationLog.length) return null;
      let credTxt = (c) =>
          c === `facolta`
            ? X`facoltà di non rispondere`
            : c === `veritiera`
              ? TT(`veritiera`)
              : c === `discutibile`
                ? TT(`discutibile`)
                : ``,
        kindTxt = (x) => (x.kind === `volontario` ? X`testimonianza` : X`interrogato`);
      return (0, j.jsxs)(j.Fragment, {
        children: [
          recapHead(X`Chi hai ascoltato finora`),
          (0, j.jsx)(`div`, {
            className: `event-stack`,
            children: dossierRounds().map((r) =>
              (0, j.jsxs)(
                `div`,
                {
                  className: `event-row`,
                  children: [
                    (0, j.jsx)(vt, { size: 18 }),
                    (0, j.jsx)(`p`, {
                      children:
                        X`Atto ${r}` +
                        ` · ` +
                        investigationLog
                          .filter((x) => x.round === r)
                          .map((x) => `${x.targetName} (${kindTxt(x)}${x.cred ? ` · ` + credTxt(x.cred) : ``})`)
                          .join(`; `),
                    }),
                  ],
                },
                `brief-${r}`,
              ),
            ),
          }),
        ],
      });
    },
    dossierResult = (id) => {
      let e = i.find((x) => x.id === id),
        mf = (x) => x?.role === `Boss` || x?.role === `Mafioso`,
        t = mf(e) || (e?.bondId != null && mf(i.find((x) => x.id === e.bondId))),
        n2 = e?.wasBlackmailed === !0 || (f.mafiaAction === `ricatto` && f.bossTargetId === e?.id),
        tw = witnessHistory.includes(e?.id),
        vl = voteHistory
          .filter((z) => z.votes[id] != null)
          .map((z) => X`${ce(z.votes[id])} (turno ${z.round})`);
      return `${vl.length ? X`Ha votato per mandare in prigione: ${vl.join(`, `)}. ` : X`Finora non ha votato per mandare in prigione nessuno. `}${t ? X`Il fascicolo mostra legami con la Mafia.` : X`Non emergono legami con la Mafia.`}${n2 ? X` La persona è stata oggetto di ricatti.` : ``}${tw ? X` La persona è stata testimone oculare.` : ``}`;
    },
    saveDossier = () => {
      let H = hearing,
        id = H.targetId,
        pl = i.find((x) => x.id === id);
      if (!pl || !H.result || !H.cred) return;
      let kind = H.kind === `vol` ? `volontario` : `interrogato`;
      if (
        H.kind !== `vol` &&
        pl.blackmail &&
        pl.blackmail.round === o &&
        !pendingRetaliation &&
        H.cred !== `facolta` &&
        !H.names.includes(pl.blackmail.demandedTargetId)
      ) {
        let bf0 = pl.bondId != null ? i.find((x) => x.id === pl.bondId) : null;
        setPendingRetaliation({
          disobedientId: pl.id,
          bondId:
            bf0 && bf0.status === `active` && bf0.role !== `Boss` && bf0.role !== `Mafioso`
              ? bf0.id
              : null,
        });
      }
      setInvestigationLog((l2) => [
        ...l2,
        {
          round: o,
          targetId: id,
          targetName: pl.name,
          result: H.result,
          kind: kind,
          cred: H.cred,
          names: H.names,
          bonus: H.kind === `bonus`,
        },
      ]);
      let nh = {
        ...H,
        view: `hub`,
        kind: null,
        pendingId: null,
        targetId: null,
        open: !1,
        gate: null,
        result: null,
        cred: null,
        names: [],
        heard: [...H.heard, id],
      };
      H.kind === `vol` && (nh.volDone = !0);
      H.kind === `int` && (nh.intDone = !0);
      H.kind === `bonus`
        ? (nh.bonusDone = !0)
        : H.names.length > 0 &&
          (nh.bonusPool = [
            ...new Set([
              ...H.bonusPool,
              ...H.names.filter((z) => z !== magistrateId && oe.some((q) => q.id === z)),
            ]),
          ]);
      setHearing(nh);
      se();
    },
    // ══════ SCELTE (SOSPETTI) E RIEPILOGHI / SOSPENSIONE / OPZIONI DI RIPRESA ══════
    nameTags = (pl, ctx) => {
      let m = {},
        addT = (id, t) => {
          id != null && (m[id] = m[id] ? m[id] + `, ` + t : t);
        };
      if (!pl) return m;
      ctx === `vote` &&
        pl.id !== magistrateId &&
        typeof y[magistrateId] === `number` &&
        addT(y[magistrateId], L(`tagMag`));
      if (pl.role === `Mafioso`) {
        let mid =
          ctx === `vote`
            ? (f.bossMsgVote ?? f.bossMsgSecret)
            : ctx === `elect`
              ? f.bossMsgElect
              : f.bossMsgSecret;
        addT(mid, L(`tagBoss`));
      }
      ctx !== `elect` &&
        pl.blackmail &&
        pl.blackmail.round === o &&
        addT(pl.blackmail.demandedTargetId, L(`tagBlackmail`));
      return m;
    },
    susDq = (e, q, a, b, lbl) => {
      let sv = f.suspicions[e.id],
        md = sv === null ? `no` : typeof sv === `number` || (f.susYes || {})[e.id] ? `yes` : null;
      return (0, j.jsx)(Dq, {
        q: q,
        a: a,
        b: b,
        mode: md,
        players: le(e),
        tags: nameTags(e, `sus`),
        selected: typeof sv === `number` ? sv : null,
        listLabel: lbl,
        onA: () =>
          p((n) => {
            let sp = { ...n.suspicions };
            sp[e.id] === null && delete sp[e.id];
            return { ...n, suspicions: sp, susYes: { ...(n.susYes || {}), [e.id]: !0 } };
          }),
        onB: () =>
          p((n) => ({
            ...n,
            suspicions: { ...n.suspicions, [e.id]: null },
            susYes: { ...(n.susYes || {}), [e.id]: !1 },
          })),
        onSelect: (z) => p((n) => ({ ...n, suspicions: { ...n.suspicions, [e.id]: z } })),
      });
    },
    recapHead = (txt) =>
      (0, j.jsx)(`p`, {
        style: {
          margin: `22px 0 10px`,
          fontFamily: `var(--font-condensed)`,
          letterSpacing: `.12em`,
          textTransform: `uppercase`,
          fontSize: `.78rem`,
          fontWeight: 700,
          color: `var(--red)`,
        },
        children: txt,
      }),
    recapPersonal = (P) => {
      let ej = jt[P.role] || {},
        bond = P.bondId != null ? i.find((x) => x.id === P.bondId) : null,
        mine = privNotes.filter((x) => x.pid === P.id),
        intel = P.role === `Poliziotto` && !P.corruptPolice ? policeIntel : [],
        rem = reminders(P, { witness: !1 }),
        isMag = P.id === magistrateId,
        none =
          !rem &&
          !intel.length &&
          !mine.length &&
          !(isMag && investigationLog.length) &&
          P.wasBlackmailed !== !0 &&
          !P.corruptPolice;
      return (0, j.jsxs)(j.Fragment, {
        children: [
          recapHead(X`Il tuo riepilogo personale`),
          (0, j.jsxs)(`div`, {
            className: `secret-result ${rc(P) === `rc-mafia` ? `tone-red` : rc(P) === `rc-law` ? `tone-blue` : `tone-black`}`,
            children: [
              (0, j.jsx)(_t, { size: 20 }),
              (0, j.jsxs)(`span`, {
                children: [
                  (0, j.jsx)(`strong`, { children: TT(P.role) + ` · ` + TT(ej.faction || ``) }),
                  ` — `,
                  goalOf(P.role, ej.objective),
                ],
              }),
            ],
          }),
          isMag &&
            P.role !== `Magistrato` &&
            (0, j.jsx)(`p`, {
              className: `action-help`,
              style: { margin: `0 0 10px` },
              children: X`Sei anche il Magistrato in carica.`,
            }),
          bond &&
            (0, j.jsxs)(`div`, {
              className: `secret-result tone-black`,
              children: [
                (0, j.jsx)(ht, { size: 20 }),
                (0, j.jsxs)(`span`, {
                  children: [
                    X`Il tuo legame più caro: `,
                    (0, j.jsx)(`strong`, { children: bond.name }),
                    bond.status === `active` ? `` : X` (non più in gioco)`,
                  ],
                }),
              ],
            }),
          rem,
          P.wasBlackmailed === !0 &&
            (0, j.jsxs)(`div`, {
              className: `secret-result tone-red`,
              children: [
                (0, j.jsx)(Tt, { size: 20 }),
                (0, j.jsx)(`span`, { children: X`Sei stato ricattato dalla Mafia.` }),
              ],
            }),
          P.corruptPolice &&
            (0, j.jsxs)(`div`, {
              className: `secret-result tone-red`,
              children: [
                (0, j.jsx)(Ct, { size: 20 }),
                (0, j.jsx)(`span`, {
                  children: X`Sei un poliziotto corrotto: non proteggi nessuno.`,
                }),
              ],
            }),
          intel.map((x, k) =>
            (0, j.jsxs)(
              `div`,
              {
                className: `secret-result tone-blue`,
                children: [
                  (0, j.jsx)(Ct, { size: 20 }),
                  (0, j.jsx)(`span`, {
                    children: X`Turno ${x.round}: hai identificato ${ce(x.id)} come membro della Mafia.`,
                  }),
                ],
              },
              `pi${k}`,
            ),
          ),
          mine.map((x, k) =>
            (0, j.jsxs)(
              `div`,
              {
                className: `witness-note`,
                children: [
                  (0, j.jsx)(`span`, { children: X`Turno ${x.r} · ${x.title}` }),
                  (0, j.jsx)(`p`, { children: x.text }),
                ],
              },
              `pn${k}`,
            ),
          ),
          isMag &&
            investigationLog.length > 0 &&
            (0, j.jsxs)(j.Fragment, {
              children: [recapHead(X`I tuoi fascicoli`), dossierSummary()],
            }),
          none &&
            (0, j.jsx)(`p`, {
              className: `action-help`,
              children: X`Nessuna informazione privata finora.`,
            }),
        ],
      });
    },
    recapPublic = () => {
      let rounds = [...new Set(chronicle.map((x) => x.r))].sort((a, b) => a - b),
        mg = i.find((x) => x.id === magistrateId);
      return (0, j.jsxs)(j.Fragment, {
        children: [
          recapHead(X`Cosa è successo finora`),
          mg &&
            (0, j.jsx)(`p`, {
              className: `action-help`,
              style: { margin: `0 0 12px` },
              children: X`Magistrato in carica: ${mg.name}.`,
            }),
          (0, j.jsx)(Rt, { players: i }),
          rounds.length === 0 &&
            interrogationLog.length === 0 &&
            (0, j.jsx)(`p`, {
              className: `action-help`,
              style: { marginTop: `14px` },
              children: X`Non è ancora successo nulla.`,
            }),
          rounds.map((r) =>
            (0, j.jsxs)(
              `div`,
              {
                children: [
                  recapHead(X`Turno ${r}`),
                  (0, j.jsx)(`div`, {
                    className: `event-stack`,
                    children: chronicle
                      .filter((x) => x.r === r)
                      .flatMap((x, k) =>
                        x.lines.map((ln, q) =>
                          (0, j.jsxs)(
                            `div`,
                            {
                              className: `event-row`,
                              children: [
                                ln.startsWith(`†`) || ln.includes(`eliminat`)
                                  ? (0, j.jsx)(wt, { size: 21 })
                                  : (0, j.jsx)(ht, { size: 21 }),
                                (0, j.jsx)(`p`, { children: ln.replace(/^†/, ``) }),
                              ],
                            },
                            `${k}-${q}`,
                          ),
                        ),
                      ),
                  }),
                ],
              },
              `rc${r}`,
            ),
          ),
          interrogationLog.length > 0 &&
            (0, j.jsxs)(`div`, {
              children: [
                recapHead(X`In tribunale`),
                (0, j.jsx)(`div`, {
                  className: `event-stack`,
                  children: interrogationLog.map((z, k) =>
                    (0, j.jsxs)(
                      `div`,
                      {
                        className: `event-row`,
                        children: [(0, j.jsx)(yt, { size: 18 }), (0, j.jsx)(`p`, { children: z })],
                      },
                      `il${k}`,
                    ),
                  ),
                }),
              ],
            }),
        ],
      });
    },
    recapModal = () =>
      recapOpen &&
      T &&
      (0, j.jsx)(`div`, {
        className: `modal-backdrop`,
        role: `presentation`,
        onClick: () => setRecapOpen(!1),
        children: (0, j.jsxs)(`section`, {
          className: `rules-modal`,
          role: `dialog`,
          "aria-modal": `true`,
          "aria-label": L(`recapBtn`),
          onClick: (z) => z.stopPropagation(),
          children: [
            (0, j.jsxs)(`div`, {
              className: `modal-head`,
              children: [
                (0, j.jsxs)(`div`, {
                  children: [
                    (0, j.jsx)(`p`, {
                      className: `eyebrow`,
                      children: X`RIEPILOGO · ` + T.name.toUpperCase(),
                    }),
                    (0, j.jsx)(`h2`, { children: X`Cosa devi ricordare` }),
                  ],
                }),
                (0, j.jsx)(`button`, {
                  onClick: () => setRecapOpen(!1),
                  "aria-label": X`Chiudi`,
                  children: `×`,
                }),
              ],
            }),
            recapPersonal(T),
            recapPublic(),
          ],
        }),
      }),
    recapPersonalPage = (P) =>
      (0, j.jsxs)(`main`, {
        className: `action-page page-enter ${rc(P)}`,
        children: [
          (0, j.jsx)(`p`, { className: `eyebrow`, children: X`RIEPILOGO PERSONALE · ` + P.name }),
          (0, j.jsx)(`h2`, {
            style: {
              fontFamily: `var(--font-display)`,
              fontSize: `2rem`,
              letterSpacing: `-.04em`,
              lineHeight: 1.05,
              margin: `6px 0 8px`,
              fontWeight: 400,
            },
            children: X`Prima di giocare, ricordati…`,
          }),
          (0, j.jsx)(`p`, {
            className: `action-help`,
            children: X`Solo tu vedi questa schermata: copri lo schermo.`,
          }),
          recapPersonal(P),
          (0, j.jsxs)(`button`, {
            className: `dark-action`,
            onClick: () => {
              se();
              setRecapPending((l) => l.filter((z) => z !== P.id));
            },
            children: [L(`gotIt`), ` `, (0, j.jsx)(A, { size: 20 })],
          }),
        ],
      }),
    recapPublicPage = () =>
      (0, j.jsxs)(`main`, {
        className: `verdict-page page-enter`,
        children: [
          (0, j.jsx)(`p`, { className: `eyebrow`, children: X`DOVE ERAVAMO RIMASTI` }),
          (0, j.jsx)(`h1`, { children: X`Riepilogo della partita` }),
          (0, j.jsx)(`p`, {
            className: `action-help`,
            children: X`Solo informazioni di pubblico dominio: nessun segreto viene rivelato.`,
          }),
          recapPublic(),
          (0, j.jsxs)(`button`, {
            className: `primary-action`,
            onClick: () => {
              se();
              setResumeRecap(!1);
            },
            children: [L(`goOn`), ` `, (0, j.jsx)(A, { size: 20 })],
          }),
        ],
      }),
    suspendGame = () => {
      let raw = window.__cnSnap,
        d = null;
      try {
        raw && window.localStorage.setItem(CN_KEY, raw);
        d = raw ? JSON.parse(raw) : null;
      } catch {}
      (setSuspendAsk(!1), setRecapOpen(!1), setQOpen(!1), ne(!1), setCnPanel(!1), setCnFromImport(!1), d && setCnOffer(d), t(`welcome`));
    },
    suspendModal = () => {
      if (!suspendAsk) return null;
      let h2s = {
          fontFamily: `var(--font-display)`,
          fontSize: `2rem`,
          fontWeight: 400,
          letterSpacing: `-.04em`,
          margin: 0,
          lineHeight: 1.05,
        },
        para = { margin: `14px 0 0` },
        grid = { display: `grid`, gap: `16px`, marginTop: `24px` },
        head = (eb, ti) => [
          (0, j.jsx)(`p`, { className: `eyebrow`, children: eb }),
          (0, j.jsx)(`h2`, { style: h2s, children: ti }),
        ],
        btn = (cls, fn, kids, st) =>
          (0, j.jsx)(`button`, { type: `button`, className: cls, style: st, onClick: fn, children: kids }),
        close = () => setSuspendAsk(!1),
        kids;
      if (pauseView === `restart`) {
        kids = [
          ...head(X`CONFERMA`, X`Ricominciare la partita?`),
          (0, j.jsx)(`p`, {
            className: `action-help`,
            style: para,
            children: X`Tutti i progressi di questa partita andranno persi e tornerai alla schermata iniziale. Vuoi davvero ricominciare?`,
          }),
          (0, j.jsxs)(`div`, {
            style: grid,
            children: [
              btn(`dark-action`, be, X`Sì, ricomincia`, { marginTop: 0 }),
              btn(`secondary-action`, () => setPauseView(`menu`), X`No, torna indietro`),
            ],
          }),
        ];
      } else if (pauseView === `export`) {
        kids = [
          ...head(X`ESPORTA`, X`Esporta i progressi`),
          (0, j.jsx)(`p`, {
            className: `action-help`,
            style: para,
            children: X`Il gioco salva da solo i progressi nella memoria di questo dispositivo: se riapri la partita da questo stesso dispositivo, riprende dal punto in cui l’avevi lasciata.`,
          }),
          (0, j.jsx)(`p`, {
            className: `action-help`,
            style: { margin: `10px 0 0` },
            children: X`Il backup viene salvato come file nella cartella Download del dispositivo: potrai condividerlo o ricaricarlo scegliendo «Importa progressi di una partita estera» all’avvio.`,
          }),
          (0, j.jsx)(`p`, {
            className: `action-help`,
            style: { margin: `10px 0 0` },
            children: X`Il file contiene i segreti della partita: condividilo solo con chi deve continuare a giocare.`,
          }),
          xpState === `fail` &&
            (0, j.jsx)(`p`, {
              className: `form-warning`,
              style: { margin: `14px 0 0` },
              children: X`Non è stato possibile creare il backup su questo dispositivo. Riprova.`,
            }),
          xpState === `done` &&
            (0, j.jsx)(`p`, {
              className: `action-help`,
              style: { margin: `14px 0 0`, fontWeight: 700 },
              children: X`Backup creato e salvato nella cartella Download. Puoi tornare alla partita oppure uscire alla schermata iniziale: la partita resta salvata su questo dispositivo.`,
            }),
          xpState === `done`
            ? (0, j.jsxs)(`div`, {
                style: grid,
                children: [
                  btn(`primary-action`, close, X`Torna alla partita`),
                  btn(`secondary-action`, suspendGame, X`Esci alla schermata iniziale`),
                ],
              })
            : (0, j.jsxs)(`div`, {
                style: grid,
                children: [
                  btn(
                    `dark-action`,
                    cnExport,
                    [(0, j.jsx)(CnUpload, { size: 18, key: `i` }), X`Crea backup progressi`],
                    { marginTop: 0 },
                  ),
                  btn(`secondary-action`, () => setPauseView(`menu`), X`Indietro`),
                ],
              }),
        ];
      } else {
        kids = [
          ...head(X`PAUSA`, X`Partita in pausa`),
          (0, j.jsx)(`p`, {
            className: `action-help`,
            style: para,
            children: X`La partita è ferma. Cosa vuoi fare?`,
          }),
          (0, j.jsxs)(`div`, {
            style: grid,
            children: [
              btn(
                `secondary-action`,
                () => setPauseView(`restart`),
                [(0, j.jsx)(St, { size: 18, key: `i` }), X`Ricomincia la partita`],
                { marginTop: 0 },
              ),
              btn(
                `dark-action`,
                () => (setXpState(`idle`), setPauseView(`export`)),
                [(0, j.jsx)(CnUpload, { size: 18, key: `i` }), X`Esporta i progressi`],
                { marginTop: 0 },
              ),
              btn(
                `primary-action blue-action`,
                suspendGame,
                X`Salva in locale e torna alla schermata principale`,
              ),
              btn(`primary-action`, close, X`Continua a giocare`),
            ],
          }),
        ];
      }
      return (0, j.jsx)(`div`, {
        className: `modal-backdrop`,
        role: `presentation`,
        onClick: close,
        children: (0, j.jsx)(`section`, {
          className: `rules-modal`,
          role: `alertdialog`,
          "aria-modal": `true`,
          "aria-label": X`Partita in pausa`,
          onClick: (z) => z.stopPropagation(),
          children: kids,
        }),
      });
    },
    blackmailNote = (bm) =>
      (0, j.jsxs)(`div`, {
        className: `blackmail-note`,
        children: [
          (0, j.jsx)(`span`, { children: X`RICATTO DELLA MAFIA` }),
          (0, j.jsx)(`strong`, {
            style: { display: `block`, fontSize: `1.3rem`, lineHeight: 1.25 },
            children: X`Fai il nome di ${ce(bm.demandedTargetId)} nella votazione e nell'interrogatorio, oppure avvaliti della Facoltà di non rispondere.`,
          }),
          (0, j.jsx)(`p`, {
            children: X`Se non rimani in silenzio e non fai questo nome, la Mafia guadagna un attacco bonus contro di te o il tuo legame più caro.`,
          }),
        ],
      }),
    magistrateBlackmailNote = (bm) =>
      (0, j.jsxs)(`div`, {
        className: `blackmail-note`,
        style: { marginTop: `18px`, textAlign: `left` },
        children: [
          (0, j.jsx)(`span`, { children: X`RICATTO DELLA MAFIA` }),
          (0, j.jsx)(`strong`, {
            style: { display: `block`, fontSize: `1.3rem`, lineHeight: 1.25 },
            children: X`Metti in cattiva luce ${ce(bm.demandedTargetId)} durante l'udienza e segnalalo come sospettato per il voto del carcere.`,
          }),
          (0, j.jsx)(`p`, {
            children: X`Se ${ce(bm.demandedTargetId)} non finisce in prigione, la Mafia guadagna un attacco bonus contro di te o contro il tuo legame più caro.`,
          }),
        ],
      }),
    witnessTipBtn = () => {
      if (!T || T.id !== witnessId || T.role === `Poliziotto` || T.id === magistrateId) return null;
      let cur = f.witnessTipId;
      return (0, j.jsxs)(`div`, {
        style: { margin: `4px 0 18px`, display: `grid`, gap: `8px` },
        children: [
          (0, j.jsxs)(`button`, {
            type: `button`,
            className: `secondary-action`,
            onClick: () => {
              (setTipSel(cur ?? null), setTipOpen(!0));
            },
            children: [(0, j.jsx)(vt, { size: 18 }), L(`tipPolice`)],
          }),
          cur != null &&
            (0, j.jsxs)(`p`, {
              className: `action-help`,
              style: { margin: 0 },
              children: [X`Soffiata inviata: `, (0, j.jsx)(`strong`, { children: ce(cur) })],
            }),
        ],
      });
    },
    tipModal = () => {
      if (!tipOpen || !T || T.id !== witnessId) return null;
      let close = () => setTipOpen(!1);
      return (0, j.jsx)(`div`, {
        className: `modal-backdrop`,
        role: `presentation`,
        onClick: close,
        children: (0, j.jsxs)(`section`, {
          className: `rules-modal`,
          role: `alertdialog`,
          "aria-modal": `true`,
          "aria-label": L(`tipPolice`),
          onClick: (z) => z.stopPropagation(),
          children: [
            (0, j.jsx)(`p`, { className: `eyebrow`, children: L(`tipPoliceUp`) }),
            (0, j.jsx)(`h2`, {
              style: {
                fontFamily: `var(--font-display)`,
                fontSize: `1.7rem`,
                fontWeight: 400,
                letterSpacing: `-.03em`,
                margin: 0,
                lineHeight: 1.1,
              },
              children: X`Comunica alla polizia chi secondo te è in pericolo (puoi indicare anche te stesso).`,
            }),
            (0, j.jsx)(`div`, {
              style: { marginTop: `18px` },
              children: (0, j.jsx)(It, {
                label: X`Chi è in pericolo`,
                players: oe,
                selected: tipSel,
                onSelect: (z) => setTipSel(z),
              }),
            }),
            (0, j.jsx)(`p`, {
              className: `action-help`,
              style: { margin: `8px 0 0` },
              children: X`La riceveranno il Poliziotto e il Magistrato nel loro turno, ma se la polizia ha già agito è troppo tardi e non potrà più farci nulla. Puoi anche non inviare nulla.`,
            }),
            (0, j.jsxs)(`div`, {
              style: { display: `grid`, gap: `14px`, marginTop: `22px` },
              children: [
                (0, j.jsx)(`button`, {
                  type: `button`,
                  className: `dark-action`,
                  style: { marginTop: 0 },
                  disabled: typeof tipSel !== `number`,
                  onClick: () => {
                    (p((t) => ({
                      ...t,
                      witnessTipId: tipSel,
                      witnessTipLate: !so.slice(c + 1).some((x) => x.role === `Poliziotto`),
                    })),
                      setTipOpen(!1));
                  },
                  children: L(`sendTip`),
                }),
                f.witnessTipId != null &&
                  (0, j.jsx)(`button`, {
                    type: `button`,
                    className: `secondary-action`,
                    onClick: () => {
                      (p((t) => ({ ...t, witnessTipId: null, witnessTipLate: !1 })), setTipOpen(!1));
                    },
                    children: X`Ritira la soffiata`,
                  }),
                (0, j.jsx)(`button`, {
                  type: `button`,
                  className: `secondary-action`,
                  onClick: close,
                  children: L(`cancel`),
                }),
              ],
            }),
          ],
        }),
      });
    },
    votePickPage = () => {
      let voters = oe.filter((z) => z.id !== magistrateId),
        rem = voters.filter((z) => y[z.id] === void 0);
      return (0, j.jsxs)(`main`, {
        className: `vote-page page-enter`,
        children: [
          (0, j.jsx)(`p`, {
            className: `eyebrow`,
            children: X`VOTAZIONE · ` + (voters.length - rem.length) + `/` + voters.length,
          }),
          (0, j.jsx)(`h1`, {
            children:
              o % 2 === 1
                ? X`Passa il dispositivo al giocatore alla tua destra.`
                : X`Passa il dispositivo al giocatore alla tua sinistra.`,
          }),
          (0, j.jsx)(`p`, {
            className: `action-help`,
            children: X`Chi riceve il telefono indica qui sotto il proprio nome, poi vota in segreto.`,
          }),
          (0, j.jsx)(It, {
            label: X`Chi sta votando?`,
            players: rem,
            selected: pickSel,
            onSelect: (z) => setPickSel(z),
          }),
          (0, j.jsxs)(`button`, {
            className: `dark-action`,
            disabled: typeof pickSel !== `number`,
            onClick: () => {
              (setVoterId(pickSel), d(!0), se());
            },
            children: [L(`startVoting`), ` `, (0, j.jsx)(A, { size: 20 })],
          }),
        ],
      });
    },
    bossMsgBtn = (ctx) => {
      if (!T || T.role !== `Boss` || bossAlone) return null;
      let cur = f[ctx === `vote` ? `bossMsgVote` : ctx === `elect` ? `bossMsgElect` : `bossMsgSecret`];
      return (0, j.jsxs)(`div`, {
        style: { margin: `4px 0 18px`, display: `grid`, gap: `8px` },
        children: [
          (0, j.jsxs)(`button`, {
            type: `button`,
            className: `secondary-action`,
            onClick: () => {
              (setBossMsgSel(cur ?? null), setBossMsgOpen(ctx));
            },
            children: [(0, j.jsx)(_t, { size: 18 }), L(`msgMafia`)],
          }),
          cur != null &&
            (0, j.jsxs)(`p`, {
              className: `action-help`,
              style: { margin: 0 },
              children: [X`Messaggio inviato: `, (0, j.jsx)(`strong`, { children: ce(cur) })],
            }),
        ],
      });
    },
    bossMsgModal = () => {
      if (!bossMsgOpen || !T || T.role !== `Boss`) return null;
      let key =
          bossMsgOpen === `vote`
            ? `bossMsgVote`
            : bossMsgOpen === `elect`
              ? `bossMsgElect`
              : `bossMsgSecret`,
        close = () => setBossMsgOpen(null);
      return (0, j.jsx)(`div`, {
        className: `modal-backdrop`,
        role: `presentation`,
        onClick: close,
        children: (0, j.jsxs)(`section`, {
          className: `rules-modal`,
          role: `alertdialog`,
          "aria-modal": `true`,
          "aria-label": L(`msgMafia`),
          onClick: (z) => z.stopPropagation(),
          children: [
            (0, j.jsx)(`p`, { className: `eyebrow`, children: L(`msgMafiaUp`) }),
            (0, j.jsx)(`h2`, {
              style: {
                fontFamily: `var(--font-display)`,
                fontSize: `1.7rem`,
                fontWeight: 400,
                letterSpacing: `-.03em`,
                margin: 0,
                lineHeight: 1.1,
              },
              children:
                bossMsgOpen === `elect`
                  ? X`Indica chi i Mafiosi devono eleggere Magistrato.`
                  : X`Segnala il nome seguente per depistaggio o votazioni.`,
            }),
            (0, j.jsx)(`div`, {
              style: { marginTop: `18px` },
              children: (0, j.jsx)(It, {
                label: X`Il nome da segnalare`,
                players: bossMsgOpen === `elect` ? oe : oe.filter((x) => x.id !== T.id),
                selected: bossMsgSel,
                onSelect: (z) => setBossMsgSel(z),
              }),
            }),
            (0, j.jsx)(`p`, {
              className: `action-help`,
              style: { margin: `8px 0 0` },
              children: X`Lo vedranno i tuoi Mafiosi nel loro turno. Puoi anche non inviare nulla.`,
            }),
            (0, j.jsxs)(`div`, {
              style: { display: `grid`, gap: `14px`, marginTop: `22px` },
              children: [
                (0, j.jsx)(`button`, {
                  type: `button`,
                  className: `dark-action`,
                  style: { marginTop: 0 },
                  disabled: typeof bossMsgSel !== `number`,
                  onClick: () => {
                    (p((t) => ({ ...t, [key]: bossMsgSel })), setBossMsgOpen(null));
                  },
                  children: L(`sendMafia`),
                }),
                f[key] != null &&
                  (0, j.jsx)(`button`, {
                    type: `button`,
                    className: `secondary-action`,
                    onClick: () => {
                      (p((t) => ({ ...t, [key]: null })), setBossMsgOpen(null));
                    },
                    children: X`Ritira il messaggio`,
                  }),
                (0, j.jsx)(`button`, {
                  type: `button`,
                  className: `secondary-action`,
                  onClick: close,
                  children: L(`cancel`),
                }),
              ],
            }),
          ],
        }),
      });
    },
    rsOk = (() => {
      let sv = cnOffer && cnOffer.s;
      if (!sv) return !0;
      let ns = sv.players.map((p) =>
        p.status === `active` ? (rsNames[p.id] ?? p.name).trim() : p.name,
      );
      return ns.every((x) => x) && new Set(ns.map((x) => x.toLowerCase())).size === ns.length;
    })(),
    resumeOptions = () => {
      let sv = cnOffer && cnOffer.s;
      if (!sv) return null;
      let act = sv.players.filter((x) => x.status === `active`);
      return (0, j.jsxs)(`div`, {
        style: { display: `grid`, gap: `14px`, margin: `0 0 24px` },
        children: [
          (0, j.jsx)(`p`, {
            className: `action-help`,
            style: { margin: 0 },
            children: X`Prima di riprendere puoi cambiare la lingua e i nomi dei giocatori rimasti in gioco.`,
          }),
          (0, j.jsx)(`div`, {
            className: `segmented`,
            style: { gridTemplateColumns: `repeat(3,minmax(0,1fr))` },
            role: `group`,
            "aria-label": `Lingua · Language`,
            children: [
              [`scn`, `Siciliano`],
              [`it`, `Italiano`],
              [`en`, `English`],
            ].map(([k, nm]) =>
              (0, j.jsx)(
                `button`,
                {
                  type: `button`,
                  className: lang === k ? `active` : ``,
                  onClick: () => setLang(k),
                  children: nm,
                },
                k,
              ),
            ),
          }),
          (0, j.jsx)(`div`, {
            className: `name-grid`,
            children: act.map((p) =>
              (0, j.jsxs)(
                `label`,
                {
                  className: `name-field`,
                  children: [
                    (0, j.jsxs)(`span`, { children: [X`Giocatore `, p.id + 1] }),
                    (0, j.jsx)(`input`, {
                      value: rsNames[p.id] ?? p.name,
                      maxLength: 18,
                      onChange: (z) => setRsNames((r2) => ({ ...r2, [p.id]: z.target.value })),
                      "aria-label": X`Nome giocatore ${p.id + 1}`,
                    }),
                  ],
                },
                p.id,
              ),
            ),
          }),
          !rsOk &&
            (0, j.jsx)(`p`, {
              className: `form-warning`,
              style: { margin: 0 },
              children: X`I nomi devono essere tutti diversi e non vuoti.`,
            }),
        ],
      });
    },
    // ══════ PROMEMORIA E SCHERMATE DI AZIONE DEI RUOLI ══════
    reminders = (q, op) => {
      op = op || {};
      let L = [],
        rm = (Ic, lbl, txt, tone) =>
          (0, j.jsxs)(
            `div`,
            {
              className: `secret-result ${tone || ``}`,
              children: [
                (0, j.jsx)(Ic, { size: 20 }),
                (0, j.jsxs)(`span`, {
                  children: [lbl + ` `, (0, j.jsx)(`strong`, { children: txt }), `.`],
                }),
              ],
            },
            lbl,
          ),
        mf = i
          .filter((x) => x.role === `Mafioso` && x.status === `active` && x.id !== q.id)
          .map((x) => x.name)
          .join(X` e `);
      q.role === `Boss` &&
        !op.skipBoss &&
        L.push(
          rm(Tt, X`Promemoria · I tuoi scagnozzi:`, mf || X`nessuno in gioco, agisci da solo`, `tone-red`),
        );
      q.role === `Mafioso` &&
        L.push(
          rm(Tt, X`Promemoria · L'altro scagnozzo:`, mf || X`non ne restano altri in gioco`, `tone-red`),
        );
      if (
        op.tip &&
        f.witnessTipId != null &&
        !f.witnessTipLate &&
        (q.role === `Poliziotto` || q.id === magistrateId) &&
        q.id !== witnessId
      ) {
        let tp = oe.find((x) => x.id === f.witnessTipId);
        tp && L.push(rm(vt, X`Segnalazione:`, X`${tp.name} sembra essere in pericolo`, `tone-blue`));
      }
      if (q.role === `Mafioso` && op.bossMsg) {
        let mid =
            op.bossMsg === `vote`
              ? (f.bossMsgVote ?? f.bossMsgSecret)
              : op.bossMsg === `elect`
                ? f.bossMsgElect
                : f.bossMsgSecret,
          mt = mid != null ? oe.find((x) => x.id === mid) : null;
        mt &&
          L.push(
            rm(
              _t,
              op.bossMsg === `elect`
                ? X`Il Boss vuole che nell'elezione del Magistrato voti per`
                : X`Il Boss vuole che per questo depistaggio o votazioni fai il nome di`,
              mt.name,
              `tone-red`,
            ),
          );
      }
      if (q.id === magistrateId) {
        let pl =
          i.find((x) => x.status === `active` && polSeat(x)) ||
          [...i].filter(polSeat).sort((a, b) => (b.policeSince || 0) - (a.policeSince || 0))[0];
        pl &&
          pl.id !== q.id &&
          L.push(
            rm(
              yt,
              X`Promemoria · Il Poliziotto:`,
              pl.status === `active` ? pl.name : pl.name + X` (non più in gioco)`,
              `tone-blue`,
            ),
          );
      }
      op.witness !== !1 &&
        witnessId === q.id &&
        f.witnessNote &&
        L.push(
          (0, j.jsxs)(
            `div`,
            {
              className: `witness-note`,
              children: [
                (0, j.jsx)(`span`, { children: X`PROMEMORIA · TESTIMONE OCULARE` }),
                (0, j.jsx)(`strong`, { children: f.witnessNote.title }),
                (0, j.jsx)(`p`, { children: f.witnessNote.text }),
              ],
            },
            `wn`,
          ),
        );
      return L.length ? (0, j.jsx)(j.Fragment, { children: L }) : null;
    },
    suspExtra = (e) =>
      (0, j.jsxs)(j.Fragment, {
        children: [
          (0, j.jsx)(`p`, {
            className: `action-help`,
            children:
              e.role === `Boss` || e.role === `Mafioso`
                ? X`Depistaggio: indica un nome per confondere il Tribunale, oppure scegli «${L(`mutu`)}». Per il Magistrato sarà un normale sospetto. Se almeno due giocatori scelgono lo stesso nome, emergerà pubblicamente senza rivelare chi lo ha segnalato.`
                : X`Come tutti, indica in segreto un sospetto, oppure scegli «${L(`susNo`)}» (nessun voto). Se almeno due giocatori scelgono lo stesso nome, emergerà pubblicamente senza rivelare chi lo ha segnalato.`,
          }),
          e.role === `Boss` || e.role === `Mafioso`
            ? susDq(
                e,
                X`Depistaggio, di chi vorresti seminare dubbi?`,
                L(`idea`),
                L(`mutu`),
                X`Depistaggio`,
              )
            : susDq(e, X`Hai un sospetto da segnalare?`, L(`idea`), L(`susNo`), X`Il tuo sospetto`),
        ],
      }),
    rc = (p) =>
      p
        ? p.id === magistrateId || p.role === `Magistrato` || p.role === `Poliziotto`
          ? `rc-law`
          : p.role === `Boss` || p.role === `Mafioso`
            ? `rc-mafia`
            : `rc-city`
        : ``,
    ic = (k) =>
      (0, j.jsx)(`span`, {
        className: `btn-ico`,
        "aria-hidden": `true`,
        dangerouslySetInnerHTML: { __html: ICO[k] },
      }),
    policeHint = (e) => {
      let mg = oe.find((x) => x.id === magistrateId && x.id !== e.id),
        miss = [];
      let pi = policeInfo(f, e.id);
      !pi.mg && f.policeProtectId === null && miss.push(X`la persona da proteggere`);
      pi.sel.length < Math.min(2, pi.cands.length) && miss.push(X`chi proteggere (al massimo 2)`);
      pi.sel.some((id) => !f.policeSigns || f.policeSigns[id] == null) &&
        miss.push(X`la difesa per ogni persona protetta`);
      f.suspicions[e.id] === void 0 && miss.push(X`il sospetto (o «${L(`susNo`)}»)`);
      return miss.length
        ? (0, j.jsx)(`p`, {
            className: `action-help`,
            children: X`Per continuare manca ancora: ${miss.join(`, `)}.`,
          })
        : null;
    },
    De = (e) => {
      let base = De0(e),
        extra =
          [`Boss`, `Mafioso`, `Poliziotto`].includes(e.role) && e.id !== magistrateId
            ? (0, j.jsxs)(j.Fragment, {
                children: [suspExtra(e), e.role === `Poliziotto` ? policeHint(e) : null],
              })
            : null;
      return (0, j.jsxs)(j.Fragment, { children: [base, extra] });
    },
    De0 = (e) => {
      let magistrateBlock = (e) => {
        let n = oe.some((e) => polSeat(e) && e.id !== magistrateId);
        return (0, j.jsxs)(j.Fragment, {
          children: [
            (0, j.jsxs)(`div`, {
              className: `action-banner law`,
              children: [
                (0, j.jsx)(yt, { size: 24 }),
                (0, j.jsxs)(`div`, {
                  children: [
                    (0, j.jsx)(`span`, { children: X`Consiglio alla Polizia` }),
                    (0, j.jsx)(`strong`, { children: X`Suggerisci chi proteggere` }),
                  ],
                }),
              ],
            }),
            (0, j.jsx)(`p`, {
              className: `action-help`,
              children: X`Di notte non si aprono fascicoli: i dossier si aprono soltanto in tribunale. Qui puoi rileggere ciò che hai scoperto finora e suggerire alla Polizia chi proteggere.`,
            }),
            n
              ? (0, j.jsxs)(j.Fragment, {
                  children: [
                    (0, j.jsx)(`p`, {
                      className: `action-help`,
                      children: X`Suggerisci alla Polizia chi proteggere questa notte.`,
                    }),
                    (0, j.jsx)(It, {
                      label: X`Suggerimento per la Polizia`,
                      players: oe.filter((t) => t.id !== e.id),
                      selected: f.policeSuggestionId,
                      onSelect: (e) =>
                        p((t) => ({ ...t, policeSuggestionId: e })),
                    }),
                  ],
                })
              : (0, j.jsx)(`p`, {
                  className: `action-help`,
                  children: X`Non c'è più un Poliziotto in gioco: nessun suggerimento da dare.`,
                }),
          ],
        });
      };
      if (e.role === `Boss`) {
        let e2 = oe.filter((e) => e.role !== `Boss` && e.role !== `Mafioso`);
        return (0, j.jsxs)(j.Fragment, {
          children: [
            (0, j.jsxs)(`div`, {
              className: `action-banner mafia`,
              children: [
                (0, j.jsx)(_t, { size: 24 }),
                (0, j.jsxs)(`div`, {
                  children: [
                    (0, j.jsx)(`span`, { children: X`Operazione del Boss` }),
                    (0, j.jsx)(`strong`, { children: X`Indica un solo bersaglio` }),
                  ],
                }),
              ],
            }),
            newBossP &&
              (0, j.jsxs)(`div`, {
                className: `secret-result tone-red`,
                children: [
                  (0, j.jsx)(xt, { size: 20 }),
                  (0, j.jsxs)(`span`, {
                    children: [
                      X`Il Boss è caduto: `,
                      (0, j.jsx)(`strong`, { children: X`sei il nuovo Boss` }),
                      X`. I tuoi Mafiosi: `,
                      (0, j.jsx)(`strong`, {
                        children:
                          oe
                            .filter((x) => x.role === `Mafioso`)
                            .map((x) => x.name)
                            .join(X` e `) || X`nessuno`,
                      }),
                      `.`,
                    ],
                  }),
                ],
              }),
            bossAbstentionNotice &&
              (0, j.jsxs)(`div`, {
                className: `secret-result tone-red`,
                children: [
                  (0, j.jsx)(xt, { size: 20 }),
                  (0, j.jsx)(`span`, {
                    children: X`I tuoi scagnozzi si sono rifiutati di eseguire il tuo ultimo ordine.`,
                  }),
                ],
              }),
            bossAbstentionNotice &&
              !bossAlone &&
              (0, j.jsxs)(j.Fragment, {
                children: [
                  (0, j.jsx)(It, {
                    label: X`Vuoi punire uno scagnozzo?`,
                    players: [
                      { id: -1, name: X`Nessuna punizione` },
                      ...oe.filter((x) => x.role === `Mafioso`),
                    ],
                    selected: f.bossPunishId ?? -1,
                    onSelect: (id) => p((t) => ({ ...t, bossPunishId: id === -1 ? null : id })),
                  }),
                  f.bossPunishId != null &&
                    (0, j.jsx)(`p`, {
                      className: `action-help`,
                      children: X`Condanna a morte per ${ce(f.bossPunishId)}: questa notte non avrà alcuna possibilità di difesa.`,
                    }),
                ],
              }),
            (0, j.jsx)(`p`, {
              className: `action-help`,
              children: bossAlone
                ? X`Non ci sono più scagnozzi: agisci da solo. Scegli il bersaglio e se attaccare o ricattare.`
                : X`I Mafiosi riceveranno questo nome più avanti nello stesso giro e decideranno chi agisce e come.`,
            }),
            (0, j.jsx)(It, {
              label: X`Bersaglio non mafioso`,
              players: e2,
              selected: f.bossTargetId,
              onSelect: (e) => {
                p((t) => ({ ...t, bossTargetId: e }));
              },
            }),
            bossAlone &&
              ((b) =>
                (0, j.jsxs)(j.Fragment, {
                  children: [
                    (0, j.jsxs)(`div`, {
                      className: `segmented mafia-options has-icons`,
                      "aria-label": X`Azione del Boss`,
                      children: [
                        (0, j.jsx)(`button`, {
                          className: f.mafiaAction === `attacco` ? `active` : ``,
                          onClick: () =>
                            p((n) => ({
                              ...n,
                              mafiaAction: `attacco`,
                              mafiaExecutorId: b.id,
                              demandedVoteId: null,
                            })),
                          children: [ic(`attacco`), L(`atk`)],
                        }),
                        (0, j.jsx)(`button`, {
                          className: f.mafiaAction === `ricatto` ? `active` : ``,
                          onClick: () =>
                            p((n) => ({
                              ...n,
                              mafiaAction: `ricatto`,
                              mafiaExecutorId: b.id,
                              mafiaSign: null,
                            })),
                          children: [ic(`ricatto`), L(`blk`)],
                        }),
                      ],
                    }),
                    f.mafiaAction === `attacco` &&
                      (0, j.jsxs)(j.Fragment, {
                        children: [
                          (0, j.jsx)(`p`, {
                            className: `action-help`,
                            children: X`Scegli come colpire: se il bersaglio è protetto, la difesa della Polizia potrebbe fermarti.`,
                          }),
                          (0, j.jsx)(Lt, {
                            value: f.mafiaSign,
                            onChange: (s) => p((n) => ({ ...n, mafiaSign: s })),
                          }),
                        ],
                      }),
                    f.mafiaAction === `ricatto` &&
                      (0, j.jsx)(It, {
                        label: X`Nome da imporre alla persona ricattata (votazione e interrogatorio)`,
                        players: oe.filter((x) => x.id !== f.bossTargetId),
                        selected: f.demandedVoteId,
                        onSelect: (s) => p((n) => ({ ...n, demandedVoteId: s })),
                      }),
                  ],
                }))(e),
            pendingRetaliation &&
              retOpts().length > 0 &&
              (0, j.jsxs)(j.Fragment, {
                children: [
                  (0, j.jsxs)(`div`, {
                    className: `action-banner mafia`,
                    children: [
                      (0, j.jsx)(wt, { size: 24 }),
                      (0, j.jsxs)(`div`, {
                        children: [
                          (0, j.jsx)(`span`, { children: X`Attacco bonus` }),
                          (0, j.jsx)(`strong`, { children: X`Un ricatto è stato disobbedito` }),
                        ],
                      }),
                    ],
                  }),
                  (0, j.jsx)(`p`, {
                    className: `action-help`,
                    children: X`Un cittadino non ha obbedito al ricatto. La Mafia ha un attacco bonus: decidi chi colpire tra il cittadino disobbediente e il suo legame più caro (se non è un mafioso).`,
                  }),
                  (0, j.jsx)(It, {
                    label: X`Bersaglio dell'attacco bonus`,
                    players: retOpts(),
                    selected: f.retaliationTargetId,
                    onSelect: (s) => p((n) => ({ ...n, retaliationTargetId: s })),
                  }),
                  mafCnt >= 2
                    ? (0, j.jsxs)(j.Fragment, {
                        children: [
                          (0, j.jsx)(`p`, {
                            className: `field-label`,
                            children: X`Chi esegue l'attacco bonus?`,
                          }),
                          (0, j.jsxs)(`div`, {
                            className: `segmented`,
                            "aria-label": X`Esecutore dell'attacco bonus`,
                            children: [
                              (0, j.jsx)(`button`, {
                                className: f.bonusMode === `boss` ? `active` : ``,
                                onClick: () =>
                                  p((n) => ({ ...n, bonusMode: `boss`, bonusExecutorId: null })),
                                children: L(`bonusMe`),
                              }),
                              (0, j.jsx)(`button`, {
                                className: f.bonusMode === `scagnozzi` ? `active` : ``,
                                onClick: () =>
                                  p((n) => ({
                                    ...n,
                                    bonusMode: `scagnozzi`,
                                    bonusExecutorId: null,
                                  })),
                                children: L(`bonusMen`),
                              }),
                            ],
                          }),
                          f.bonusMode === `scagnozzi` &&
                            (0, j.jsx)(`p`, {
                              className: `action-help`,
                              children: X`Uno dei due scagnozzi eseguirà soltanto questo attacco; l'altro agirà come sempre sul bersaglio normale (attacco, ricatto o astensione).`,
                            }),
                          f.bonusMode === `boss` &&
                            (0, j.jsx)(`p`, {
                              className: `action-help`,
                              children: X`Colpirai tu personalmente: i due scagnozzi agiranno solo sul bersaglio normale.`,
                            }),
                        ],
                      })
                    : (0, j.jsx)(`p`, {
                        className: `action-help`,
                        children: X`Hai meno di due scagnozzi: l'attacco bonus lo esegui tu personalmente.`,
                      }),
                  (mafCnt < 2 || f.bonusMode === `boss`) &&
                    f.retaliationTargetId !== null &&
                    (0, j.jsxs)(j.Fragment, {
                      children: [
                        (0, j.jsx)(`p`, {
                          className: `action-help`,
                          children: X`Scegli come colpire ${ce(f.retaliationTargetId)}: se è protetto, la difesa della Polizia potrebbe fermare l'attacco bonus.`,
                        }),
                        (0, j.jsx)(Lt, {
                          value: f.retaliationSign ?? null,
                          onChange: (s2) => p((n) => ({ ...n, retaliationSign: s2 })),
                        }),
                      ],
                    }),
                ],
              }),
            e.id === magistrateId && magistrateBlock(e),
          ],
        });
      }
      if (e.role === `Mafioso`) {
        if (noBoss)
          return (0, j.jsxs)(`div`, {
            className: `secret-result tone-red`,
            children: [
              (0, j.jsx)(_t, { size: 20 }),
              (0, j.jsx)(`span`, {
                children: X`Senza il Boss la Mafia non può agire: questa notte nessuna operazione.`,
              }),
            ],
          });
        let t = f.mafiaExecutorId !== null && f.mafiaExecutorId !== e.id,
          n = f.mafiaExecutorId === e.id,
          r = oe.filter((e) => e.id !== f.bossTargetId),
          i = (t) =>
            p((n) => ({
              ...n,
              mafiaAction: t,
              mafiaExecutorId: e.id,
              mafiaAbstentions: { ...n.mafiaAbstentions, [e.id]: !1 },
              demandedVoteId: t === `ricatto` ? n.demandedVoteId : null,
              mafiaSign: t === `attacco` ? n.mafiaSign : null,
            })),
          a2 = () =>
            p((t) => ({
              ...t,
              mafiaAction: t.mafiaExecutorId === e.id ? null : t.mafiaAction,
              mafiaExecutorId: t.mafiaExecutorId === e.id ? null : t.mafiaExecutorId,
              demandedVoteId: t.mafiaExecutorId === e.id ? null : t.demandedVoteId,
              mafiaSign: t.mafiaExecutorId === e.id ? null : t.mafiaSign,
              mafiaAbstentions: { ...t.mafiaAbstentions, [e.id]: !0 },
            }));
        let bonusOn =
            pendingRetaliation &&
            retOpts().length > 0 &&
            mafCnt >= 2 &&
            f.bonusMode === `scagnozzi` &&
            f.retaliationTargetId !== null,
          firstM = so.find((x) => x.role === `Mafioso`),
          isFirstM = !!firstM && firstM.id === e.id,
          otherM = so.find((x) => x.role === `Mafioso` && x.id !== e.id),
          bonusMine = bonusOn && f.bonusExecutorId === e.id,
          normalUI = () =>
            t
              ? f.mafiaAction === `attacco` && f.mafiaSign !== `rivoltella`
                ? (0, j.jsxs)(`div`, {
                    className: `secret-result tone-red`,
                    children: [
                      (0, j.jsx)(xt, { size: 20 }),
                      (0, j.jsx)(`span`, {
                        children: X`L’altro Mafioso attacca ${ce(f.bossTargetId)} con un metodo a cui non puoi unirti: ci si può unire solo al conflitto a fuoco. Conferma il passaggio.`,
                      }),
                    ],
                  })
                : f.mafiaAction === `attacco`
                  ? (0, j.jsxs)(j.Fragment, {
                      children: [
                        (0, j.jsxs)(`div`, {
                          className: `secret-result tone-red`,
                          children: [
                            (0, j.jsx)(xt, { size: 20 }),
                            (0, j.jsx)(`span`, {
                              children: X`L’altro Mafioso ha scelto di attaccare ${ce(f.bossTargetId)} con la rivoltella. Puoi unirti al conflitto a fuoco.`,
                            }),
                          ],
                        }),
                        (0, j.jsxs)(`div`, {
                          className: `segmented has-icons`,
                          "aria-label": X`Unirsi al conflitto a fuoco`,
                          children: [
                            (0, j.jsx)(`button`, {
                              className: f.mafiaJoin[e.id] === !0 ? `active` : ``,
                              onClick: () =>
                                p((n) => ({
                                  ...n,
                                  mafiaJoin: { ...n.mafiaJoin, [e.id]: !0 },
                                  mafiaSign2: `rivoltella`,
                                })),
                              children: [ic(`si`), L(`joinYes`)],
                            }),
                            (0, j.jsx)(`button`, {
                              className: f.mafiaJoin[e.id] === !1 ? `active` : ``,
                              onClick: () =>
                                p((n) => ({
                                  ...n,
                                  mafiaJoin: { ...n.mafiaJoin, [e.id]: !1 },
                                  mafiaSign2: null,
                                })),
                              children: [ic(`no`), L(`joinNo`)],
                            }),
                          ],
                        }),
                        null,
                      ],
                    })
                  : (0, j.jsxs)(`div`, {
                      className: `secret-result tone-red`,
                      children: [
                        (0, j.jsx)(xt, { size: 20 }),
                        (0, j.jsx)(`span`, {
                          children: X`L’azione è già stata assegnata dall’altro Mafioso. Conferma il passaggio senza crearne un’altra.`,
                        }),
                      ],
                    })
              : (0, j.jsxs)(j.Fragment, {
                  children: [
                    !isFirstM &&
                      firstM &&
                      f.mafiaAbstentions[firstM.id] === !0 &&
                      (0, j.jsxs)(`div`, {
                        className: `secret-result tone-red`,
                        children: [
                          (0, j.jsx)(xt, { size: 20 }),
                          (0, j.jsx)(`span`, {
                            children: X`Il tuo compare ha lasciato che te ne occupassi tu. Scegli come agire sul bersaglio.`,
                          }),
                        ],
                      }),
                    (0, j.jsxs)(`div`, {
                      className: `segmented mafia-options has-icons`,
                      "aria-label": X`Azione della Mafia`,
                      children: [
                        (0, j.jsx)(`button`, {
                          className: n && f.mafiaAction === `attacco` ? `active` : ``,
                          onClick: () => i(`attacco`),
                          children: [ic(`attacco`), L(`atk`)],
                        }),
                        (0, j.jsx)(`button`, {
                          className: n && f.mafiaAction === `ricatto` ? `active` : ``,
                          onClick: () => i(`ricatto`),
                          children: [ic(`ricatto`), L(`blk`)],
                        }),
                        (0, j.jsx)(`button`, {
                          className: f.mafiaAbstentions[e.id] ? `active` : ``,
                          onClick: a2,
                          children: [
                            ic(`astensione`),
                            isFirstM && otherM ? L(`pass`) : L(`nothing`),
                          ],
                        }),
                      ],
                    }),
                    n &&
                      f.mafiaAction === `attacco` &&
                      (0, j.jsxs)(j.Fragment, {
                        children: [
                          (0, j.jsx)(`p`, {
                            className: `action-help`,
                            children: X`Scegli come colpire: se il bersaglio è protetto, la difesa della Polizia potrebbe fermarti.`,
                          }),
                          (0, j.jsx)(Lt, {
                            value: f.mafiaSign,
                            onChange: (e) => p((t) => ({ ...t, mafiaSign: e })),
                          }),
                        ],
                      }),
                    n &&
                      f.mafiaAction === `ricatto` &&
                      (0, j.jsx)(It, {
                        label: X`Nome da imporre alla persona ricattata (votazione e interrogatorio)`,
                        players: r,
                        selected: f.demandedVoteId,
                        onSelect: (e) => p((t) => ({ ...t, demandedVoteId: e })),
                      }),
                  ],
                });
        return (0, j.jsxs)(j.Fragment, {
          children: [
            newBossP &&
              (0, j.jsxs)(`div`, {
                className: `secret-result tone-red`,
                children: [
                  (0, j.jsx)(xt, { size: 20 }),
                  (0, j.jsxs)(`span`, {
                    children: [
                      X`Il Boss è caduto: il nuovo Boss è `,
                      (0, j.jsx)(`strong`, { children: newBossP.name }),
                      `.`,
                    ],
                  }),
                ],
              }),
            (0, j.jsxs)(`div`, {
              className: `action-banner mafia`,
              children: [
                (0, j.jsx)(bt, { size: 24 }),
                (0, j.jsxs)(`div`, {
                  children: [
                    (0, j.jsx)(`span`, { children: X`Codice del Mafioso` }),
                    (0, j.jsxs)(`strong`, { children: [X`Bersaglio: `, ce(f.bossTargetId)] }),
                  ],
                }),
              ],
            }),
            bonusOn
              ? (0, j.jsxs)(j.Fragment, {
                  children: [
                    isFirstM &&
                      (0, j.jsxs)(j.Fragment, {
                        children: [
                          (0, j.jsxs)(`div`, {
                            className: `secret-result tone-red`,
                            children: [
                              (0, j.jsx)(wt, { size: 20 }),
                              (0, j.jsxs)(`span`, {
                                children: [
                                  (0, j.jsx)(`strong`, { children: X`Attacco bonus. ` }),
                                  X`Il Boss ha affidato agli scagnozzi l'attacco contro `,
                                  (0, j.jsx)(`strong`, { children: ce(f.retaliationTargetId) }),
                                  X`. Solo uno di voi due lo esegue: l'altro agisce come sempre sul bersaglio normale.`,
                                ],
                              }),
                            ],
                          }),
                          (0, j.jsxs)(`div`, {
                            className: `segmented`,
                            "aria-label": X`Chi esegue l'attacco bonus`,
                            children: [
                              (0, j.jsx)(`button`, {
                                className: f.bonusExecutorId === e.id ? `active` : ``,
                                onClick: () =>
                                  p((n) => {
                                    let mine = n.mafiaExecutorId === e.id;
                                    return {
                                      ...n,
                                      bonusExecutorId: e.id,
                                      mafiaAction: mine ? null : n.mafiaAction,
                                      mafiaExecutorId: mine ? null : n.mafiaExecutorId,
                                      demandedVoteId: mine ? null : n.demandedVoteId,
                                      mafiaSign: mine ? null : n.mafiaSign,
                                      mafiaAbstentions: { ...n.mafiaAbstentions, [e.id]: !1 },
                                    };
                                  }),
                                children: L(`bonusMe`),
                              }),
                              (0, j.jsx)(`button`, {
                                className:
                                  f.bonusExecutorId !== null && f.bonusExecutorId !== e.id
                                    ? `active`
                                    : ``,
                                onClick: () => p((n) => ({ ...n, bonusExecutorId: otherM.id })),
                                children: L(`bonusOther`),
                              }),
                            ],
                          }),
                          bonusMine &&
                            (0, j.jsxs)(j.Fragment, {
                              children: [
                                (0, j.jsx)(`p`, {
                                  className: `action-help`,
                                  children: X`Scegli come colpire ${ce(f.retaliationTargetId)}: se è protetto, la difesa della Polizia potrebbe fermare l'attacco bonus.`,
                                }),
                                (0, j.jsx)(Lt, {
                                  value: f.retaliationSign ?? null,
                                  onChange: (s2) => p((n) => ({ ...n, retaliationSign: s2 })),
                                }),
                              ],
                            }),
                        ],
                      }),
                    bonusMine &&
                      !isFirstM &&
                      (0, j.jsxs)(`div`, {
                        className: `secret-result tone-red`,
                        children: [
                          (0, j.jsx)(wt, { size: 20 }),
                          (0, j.jsxs)(`span`, {
                            children: [
                              (0, j.jsx)(`strong`, { children: X`Attacco bonus. ` }),
                              X`Tocca a te: puoi soltanto attaccare `,
                              (0, j.jsx)(`strong`, { children: ce(f.retaliationTargetId) }),
                              X`. Non puoi ricattare né astenerti. Scegli il tipo di attacco, poi conferma il passaggio.`,
                            ],
                          }),
                        ],
                      }),
                    bonusMine &&
                      !isFirstM &&
                      (0, j.jsxs)(j.Fragment, {
                        children: [
                          (0, j.jsx)(`p`, {
                            className: `action-help`,
                            children: X`Scegli come colpire ${ce(f.retaliationTargetId)}: se è protetto, la difesa della Polizia potrebbe fermare l'attacco bonus.`,
                          }),
                          (0, j.jsx)(Lt, {
                            value: f.retaliationSign ?? null,
                            onChange: (s2) => p((n) => ({ ...n, retaliationSign: s2 })),
                          }),
                        ],
                      }),
                    f.bonusExecutorId !== null &&
                      !bonusMine &&
                      (0, j.jsxs)(j.Fragment, {
                        children: [
                          (0, j.jsxs)(`div`, {
                            className: `secret-result tone-red`,
                            children: [
                              (0, j.jsx)(wt, { size: 20 }),
                              (0, j.jsxs)(`span`, {
                                children: [
                                  (0, j.jsx)(`strong`, { children: X`Attacco bonus. ` }),
                                  isFirstM
                                    ? X`L'attacco bonus contro `
                                    : X`L'altro scagnozzo esegue l'attacco bonus contro `,
                                  (0, j.jsx)(`strong`, { children: ce(f.retaliationTargetId) }),
                                  isFirstM ? X` spetta all'altro scagnozzo. ` : `. `,
                                  X`Tu agisci come sempre sul bersaglio normale.`,
                                ],
                              }),
                            ],
                          }),
                          normalUI(),
                        ],
                      }),
                  ],
                })
              : normalUI(),
            pendingRetaliation &&
              retOpts().length > 0 &&
              !bonusOn &&
              (0, j.jsxs)(`div`, {
                className: `secret-result tone-red`,
                children: [
                  (0, j.jsx)(wt, { size: 20 }),
                  (0, j.jsxs)(`span`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Attacco bonus. ` }),
                      X`Un cittadino ha disobbedito al ricatto: `,
                      (0, j.jsx)(`strong`, { children: ce(pendingRetaliation.disobedientId) }),
                      X`. L'attacco bonus lo esegue personalmente il Boss: potrà colpire lui o il suo legame più caro (se non è un mafioso). Tu agisci come sempre sul bersaglio normale.`,
                    ],
                  }),
                ],
              }),
            e.id === magistrateId && magistrateBlock(e),
          ],
        });
      }
      return e.role === `Poliziotto`
        ? (0, j.jsxs)(j.Fragment, {
            children: [
              (0, j.jsxs)(`div`, {
                className: `action-banner law`,
                children: [
                  (0, j.jsx)(Ct, { size: 24 }),
                  (0, j.jsxs)(`div`, {
                    children: [
                      (0, j.jsx)(`span`, { children: X`Scorta operativa` }),
                      (0, j.jsx)(`strong`, { children: X`Proteggi e prepara la difesa` }),
                    ],
                  }),
                ],
              }),
              policeIntel.length > 0 &&
                (0, j.jsxs)(`div`, {
                  className: `secret-result tone-blue`,
                  children: [
                    (0, j.jsx)(vt, { size: 20 }),
                    (0, j.jsxs)(`span`, {
                      children: [
                        X`Colto in flagrante, hai identificato un membro della Mafia: `,
                        (0, j.jsx)(`strong`, {
                          children: [...new Set(policeIntel.map((x) => x.id))]
                            .map((x) => ce(x))
                            .join(`, `),
                        }),
                        `.`,
                      ],
                    }),
                  ],
                }),
              ((pi) =>
                (0, j.jsxs)(j.Fragment, {
                  children: [
                    pi.mg &&
                      (0, j.jsxs)(`div`, {
                        className: `secret-result tone-blue`,
                        children: [
                          (0, j.jsx)(Ct, { size: 20 }),
                          (0, j.jsx)(`span`, {
                            children: X`Puoi proteggere al massimo 2 persone tra il Magistrato, chi ti indica il Magistrato e chi ti segnala il testimone.`,
                          }),
                        ],
                      }),
                    pi.mg &&
                      f.policeSuggestionId !== null &&
                      (0, j.jsxs)(`div`, {
                        className: `secret-result tone-blue`,
                        children: [
                          (0, j.jsx)(yt, { size: 20 }),
                          (0, j.jsxs)(`span`, {
                            children: [
                              X`Il Magistrato suggerisce di proteggere: `,
                              (0, j.jsx)(`strong`, { children: ce(f.policeSuggestionId) }),
                              `.`,
                            ],
                          }),
                        ],
                      }),
                    pi.cands.some((c) => c.tags.includes(`tip`)) &&
                      f.witnessTipId != null &&
                      (0, j.jsxs)(`div`, {
                        className: `secret-result tone-black`,
                        children: [
                          (0, j.jsx)(vt, { size: 20 }),
                          (0, j.jsxs)(`span`, {
                            children: [
                              X`Il testimone oculare ti segnala che `,
                              (0, j.jsx)(`strong`, { children: ce(f.witnessTipId) }),
                              X` sembra essere in pericolo.`,
                            ],
                          }),
                        ],
                      }),
                    !pi.mg &&
                      (0, j.jsx)(It, {
                        label: X`Persona da proteggere`,
                        players: oe,
                        selected: f.policeProtectId,
                        onSelect: (s) => p((n) => ({ ...n, policeProtectId: s })),
                      }),
                    pi.cands.length > 2 &&
                      (0, j.jsx)(Nm, {
                        label: X`Chi proteggi? (al massimo 2)`,
                        players: pi.cands.map((c) => ({ id: c.id, name: ce(c.id) })),
                        selected: pi.sel,
                        onToggle: (id) =>
                          p((n) => {
                            let cur = (n.policeSel || []).filter((x) =>
                                pi.cands.some((c) => c.id === x),
                              ),
                              nx = cur.includes(id)
                                ? cur.filter((x) => x !== id)
                                : cur.length >= 2
                                  ? cur
                                  : [...cur, id],
                              sg = { ...(n.policeSigns || {}) };
                            Object.keys(sg).forEach((k) => nx.includes(Number(k)) || delete sg[k]);
                            return { ...n, policeSel: nx, policeSigns: sg };
                          }),
                      }),
                    pi.cands.length > 0 &&
                      (0, j.jsx)(`p`, {
                        className: `action-help`,
                        children: pi.cands
                          .map(
                            (c) =>
                              ce(c.id) +
                              ` (` +
                              c.tags
                                .map((tg) =>
                                  tg === `mag`
                                    ? X`Magistrato`
                                    : tg === `sug`
                                      ? X`indicato dal Magistrato`
                                      : tg === `tip`
                                        ? X`segnalazione`
                                        : X`scelta tua`,
                                )
                                .join(` · `) +
                              `)`,
                          )
                          .join(` · `),
                      }),
                    ...pi.sel.flatMap((id, k) => [
                      (0, j.jsx)(
                        `p`,
                        { className: `field-label`, children: X`Difesa per ${ce(id)}` },
                        `plb${k}`,
                      ),
                      (0, j.jsx)(
                        Lt,
                        {
                          kind: `police`,
                          off:
                            pi.sel
                              .filter((x) => x !== id)
                              .map((x) => (f.policeSigns || {})[x])[0] ?? null,
                          value: (f.policeSigns || {})[id] ?? null,
                          onChange: (sg) =>
                            p((n) => ({ ...n, policeSigns: { ...(n.policeSigns || {}), [id]: sg } })),
                        },
                        `plt${k}`,
                      ),
                    ]),
                  ],
                }))(policeInfo(f, e.id)),
              e.id === magistrateId && magistrateBlock(e),
            ],
          })
        : (0, j.jsxs)(j.Fragment, {
            children: [
              witnessId === e.id &&
                (0, j.jsxs)(`div`, {
                  className: `witness-note`,
                  children: [
                    (0, j.jsx)(`span`, { children: X`TESTIMONE OCULARE` }),
                    (0, j.jsx)(`strong`, { children: witnessTitle() }),
                    (0, j.jsx)(`p`, { children: witnessMsg() }),
                    (0, j.jsx)(`p`, {
                      className: `witness-hint`,
                      children: X`Solo tu lo sai: usalo con cautela in piazza.`,
                    }),
                  ],
                }),
              e.id !== magistrateId &&
                (0, j.jsxs)(`div`, {
                  className: `action-banner city`,
                  children: [
                    (0, j.jsx)(Tt, { size: 24 }),
                    (0, j.jsxs)(`div`, {
                      children: [
                        (0, j.jsx)(`span`, { children: X`Fiuto della piazza` }),
                        (0, j.jsx)(`strong`, { children: X`Chi ti convince meno?` }),
                      ],
                    }),
                  ],
                }),
              e.id !== magistrateId &&
                (0, j.jsx)(`p`, {
                  className: `action-help`,
                  children: X`Ogni notte devi indicare un sospetto, oppure scegliere «${L(`susNo`)}» (nessun voto). Se almeno due giocatori scelgono lo stesso nome, emergerà pubblicamente senza rivelare chi lo ha segnalato.`,
                }),
              e.id !== magistrateId &&
                susDq(
                  e,
                  X`Hai un sospetto da segnalare?`,
                  L(`idea`),
                  L(`susNo`),
                  X`Il tuo sospetto`,
                ),
              e.id === magistrateId && magistrateBlock(e),
            ],
          });
    },
    Oe = () => {
      if (!u) return we(`azione`);
      if (!T) return null;
      return (0, j.jsxs)(`main`, {
        className: `action-page page-enter ${rc(T)}`,
        children: [
          (0, j.jsxs)(`p`, { className: `eyebrow`, children: [X`AZIONE SEGRETA · `, T.name] }),
          (0, j.jsx)(`button`, {
            type: `button`,
            onClick: () => setRecapOpen(!0),
            style: {
              display: `block`,
              background: `none`,
              border: 0,
              padding: 0,
              margin: `-6px 0 18px`,
              color: `currentColor`,
              opacity: 0.85,
              font: `inherit`,
              fontWeight: 700,
              fontSize: `.9rem`,
              textDecoration: `underline`,
              cursor: `pointer`,
              textAlign: `left`,
            },
            children: L(`recapBtn`),
          }),
          T.id === magistrateId && dossierBrief(),
          reminders(T, { witness: !1, bossMsg: `secret`, tip: !0, skipBoss: !!newBossP && T.role === `Boss` }),
          T.policeSince === o - 1 &&
            (0, j.jsxs)(`div`, {
              className: `secret-result ${T.corruptPolice ? `tone-red` : `tone-blue`}`,
              children: [
                (0, j.jsx)(Ct, { size: 20 }),
                (0, j.jsx)(`span`, {
                  children: T.corruptPolice
                    ? X`Il Magistrato ti ha scelto come nuovo Poliziotto, ma resti al servizio della Mafia: sei un poliziotto corrotto e non proteggi nessuno.`
                    : [
                        X`Il Magistrato ti ha scelto in segreto: `,
                        (0, j.jsx)(`strong`, { children: X`sei il nuovo Poliziotto` }),
                        X`. Da questa notte proteggi fino a due persone tra Magistrato, indicazione del Magistrato e segnalazioni.`,
                      ],
                }),
              ],
            }),
          De(T),
          bossMsgBtn(`secret`),
          witnessTipBtn(),
          (0, j.jsxs)(`button`, {
            className: `dark-action`,
            disabled: !fe(T),
            onClick: pe,
            children: [L(`ok`) + ` `, (0, j.jsx)(A, { size: 20 })],
          }),
        ],
      });
    },
    ke = (e, t, n) =>
      (0, j.jsxs)(`main`, {
        className: `verdict-page page-enter`,
        children: [
          (0, j.jsx)(`p`, { className: `eyebrow`, children: X`BOLLETTINO PUBBLICO` }),
          (0, j.jsx)(`h1`, { children: e }),
          (0, j.jsx)(`div`, {
            className: `event-stack`,
            children: m.map((e, t) =>
              (0, j.jsxs)(
                `div`,
                {
                  className: `event-row`,
                  children: [
                    e.startsWith(`†`) || e.includes(`eliminat`) || e.includes(`punito`)
                      ? (0, j.jsx)(wt, { size: 21 })
                      : (0, j.jsx)(ht, { size: 21 }),
                    (0, j.jsx)(`p`, { children: e.replace(/^†/, ``) }),
                  ],
                },
                `${e}-${t}`,
              ),
            ),
          }),
          (0, j.jsx)(Rt, { players: i }),
          (0, j.jsxs)(`button`, {
            className: `primary-action`,
            onClick: n,
            children: [t, ` `, (0, j.jsx)(A, { size: 20 })],
          }),
        ],
      });
  // ══════ RENDERING: riepiloghi iniziali, poi la schermata della fase corrente ══════
  // Se(welcome) Ce(setup) Te(rolePass) ... Oe(secretPass): una funzione per fase, elencate qui sotto.
  if (!cnOffer && resumeRecap && e !== `welcome` && e !== `setup`)
    return (0, j.jsxs)(`div`, {
      className: `app-shell`,
      children: [xe(), recapPublicPage(), suspendModal()],
    });
  if (
    !cnOffer &&
    u &&
    T &&
    [
      `secretPass`,
      `votePass`,
      `magistrateElectionPass`,
      `policeElectionPass`,
      `magistrateReview`,
    ].includes(e) &&
    recapPending.includes(T.id)
  )
    return (0, j.jsxs)(`div`, {
      className: `app-shell`,
      children: [xe(), recapPersonalPage(T), suspendModal()],
    });
  return (0, j.jsxs)(`div`, {
    className: `app-shell`,
    children: [
      xe(),
      e === `welcome` && Se(),
      e === `setup` && Ce(),
      e === `gameIntro` && introPage(),
      e === `rolePass` && Te(),
      e === `roundIntro` && Ee(),
      e === `secretPass` && Oe(),
      e === `resolution` && ke(X`La notte ha lasciato tracce.`, L(`goOn`), O),
      e === `magistrateElectionNews` &&
        (() => {
          let mx = magistrateExit || { kind: `prison`, name: `—`, headline: X`Il Magistrato non può più continuare`, lines: [] },
            tail = re
              ? [X`Il Tribunale resta senza guida proprio mentre la partita volge al termine.`]
              : [
                  X`La giustizia non può restare senza un volto: serve un nuovo Magistrato che guidi le indagini.`,
                  X`La città deve eleggerlo ora: il telefono passerà di mano in mano e ognuno voterà in segreto.`,
                ];
          return (0, j.jsxs)(`main`, {
            className: `verdict-page page-enter`,
            children: [
              (0, j.jsx)(`p`, { className: `eyebrow`, children: X`EDIZIONE STRAORDINARIA` }),
              (0, j.jsx)(`h1`, { children: mx.headline }),
              (0, j.jsx)(`div`, {
                className: `event-stack`,
                children: [...mx.lines, ...tail].map((ln, ix) =>
                  (0, j.jsxs)(
                    `div`,
                    {
                      className: `event-row`,
                      children: [
                        ix === 0 && mx.kind === `dead`
                          ? (0, j.jsx)(wt, { size: 21 })
                          : (0, j.jsx)(ht, { size: 21 }),
                        (0, j.jsx)(`p`, { children: ln }),
                      ],
                    },
                    `mx-${ix}`,
                  ),
                ),
              }),
              (0, j.jsx)(Rt, { players: i }),
              (0, j.jsxs)(`button`, {
                className: `primary-action`,
                onClick: () => {
                  re
                    ? (l(0), d(!1), ee(void 0), t(`voteResult`))
                    : (l(0), d(!1), ee(void 0), t(`magistrateElectionPass`));
                },
                children: [re ? L(`goOn`) : X`Avvia la votazione`, ` `, (0, j.jsx)(A, { size: 20 })],
              }),
            ],
          });
        })(),
      e === `magistrateElectionPass` &&
        (() => {
          if (!u) return we(`voto`);
          if (!T) return null;
          let e = oe;
          return (0, j.jsxs)(`main`, {
            className: `vote-page page-enter ${rc(T)}`,
            children: [
              (0, j.jsxs)(`p`, {
                className: `eyebrow`,
                children: [X`ELEZIONE SEGRETA · `, T.name],
              }),
              (0, j.jsx)(`h1`, { children: X`Chi deve guidare le indagini?` }),
              (0, j.jsx)(`p`, {
                children: X`Il Magistrato non può più continuare. Scegli chi dovrà indagare da ora in poi.`,
              }),
              reminders(T, { bossMsg: `elect` }),
              bossMsgBtn(`elect`),
              (0, j.jsx)(It, {
                label: X`Il tuo voto`,
                players: e,
                tags: nameTags(T, `elect`),
                selected: typeof x == `number` ? x : null,
                onSelect: (e) => ee(e),
              }),
              (0, j.jsxs)(`button`, {
                className: `dark-action`,
                disabled: typeof x != `number`,
                onClick: () => castElectionVote(x),
                children: [L(`done`) + ` `, (0, j.jsx)(A, { size: 20 })],
              }),
            ],
          });
        })(),
      e === `magistrateElectionResult` &&
        ke(X`La comunità ha deciso.`, re ? X`Scopri come finisce` : L(`goOn`), () =>
          re
            ? t(`gameOver`)
            : postElectionPhase === `magistrateReview`
              ? startDiscussion()
              : t(postElectionPhase ?? `roundIntro`),
        ),
      e === `discussion` &&
        (() => {
          let tm = Math.floor(S / 60),
            ts = String(S % 60).padStart(2, `0`),
            hasMag = oe.some((x) => x.id === magistrateId),
            H = hearing,
            setH = (u2) => setHearing((h2) => ({ ...h2, ...u2 })),
            pub = (s2) => setInterrogationLog((l2) => (l2.includes(s2) ? l2 : [...l2, s2])),
            box = (Ic, ttl, txt) =>
              (0, j.jsxs)(`div`, {
                className: `protocol-card`,
                children: [
                  (0, j.jsx)(Ic, { size: 22 }),
                  (0, j.jsxs)(`div`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: ttl }),
                      (0, j.jsx)(`span`, { children: txt }),
                    ],
                  }),
                ],
              }),
            wrap = { display: `grid`, gap: `16px`, marginTop: `18px` },
            free = oe.filter((x) => x.id !== magistrateId && !H.heard.includes(x.id)),
            bonusPool = H.bonusPool.filter((z) => free.some((x) => x.id === z)),
            bonusAvail = !H.bonusDone && bonusPool.length > 0,
            qModal =
              qOpen &&
              (0, j.jsx)(`div`, {
                className: `modal-backdrop`,
                role: `presentation`,
                onClick: () => setQOpen(!1),
                children: (0, j.jsxs)(`section`, {
                  className: `rules-modal`,
                  role: `dialog`,
                  "aria-modal": `true`,
                  "aria-label": L(`hintsInterr`),
                  onClick: (e) => e.stopPropagation(),
                  children: [
                    (0, j.jsxs)(`div`, {
                      className: `modal-head`,
                      children: [
                        (0, j.jsxs)(`div`, {
                          children: [
                            (0, j.jsx)(`p`, { className: `eyebrow`, children: X`MAGISTRATO` }),
                            (0, j.jsx)(`h2`, { children: L(`hintsInterr`) }),
                          ],
                        }),
                        (0, j.jsx)(`button`, {
                          type: `button`,
                          "aria-label": X`Chiudi`,
                          onClick: () => setQOpen(!1),
                          children: `×`,
                        }),
                      ],
                    }),
                    (0, j.jsx)(`ol`, {
                      children: [
                        X`Hai qualcosa da dichiarare?`,
                        X`Perché nel turno precedente volevi mandare in prigione…?`,
                        X`Cosa sai sul conto di…?`,
                        X`Dove eri la notte in cui è stato attaccato…?`,
                        X`Puoi fare qualsiasi domanda pertinente al gioco.`,
                      ].map((q, k) =>
                        (0, j.jsx)(
                          `li`,
                          { children: (0, j.jsx)(`strong`, { children: q }) },
                          `sugg-${k}`,
                        ),
                      ),
                    }),
                    (0, j.jsx)(`button`, {
                      className: `primary-action`,
                      onClick: () => setQOpen(!1),
                      children: X`Chiudi`,
                    }),
                  ],
                }),
              }),
            openHearing = (k) =>
              setH({
                view: k,
                kind: k,
                pendingId: null,
                targetId: null,
                open: !1,
                result: null,
                cred: null,
                names: [],
              }),
            backToHub = () =>
              setH({
                view: `hub`,
                kind: null,
                pendingId: null,
                targetId: null,
                open: !1,
                gate: null,
                result: null,
                cred: null,
                names: [],
              });
          if (hasMag && !discReady) {
            let mg = oe.find((x) => x.id === magistrateId);
            return (0, j.jsxs)(`main`, {
              className: `privacy-page page-enter`,
              style: { background: `var(--blue-dark)` },
              children: [
                (0, j.jsx)(`div`, {
                  className: `privacy-icon`,
                  children: (0, j.jsx)(yt, { size: 34 }),
                }),
                (0, j.jsx)(`p`, {
                  className: `eyebrow`,
                  children: X`TRIBUNALE · INIZIA L'UDIENZA`,
                }),
                (0, j.jsxs)(`h1`, {
                  children: [
                    X`Dai il telefono al Magistrato`,
                    (0, j.jsx)(`br`, {}),
                    (0, j.jsx)(`span`, { style: { color: `var(--gold)` }, children: mg.name }),
                  ],
                }),
                (0, j.jsx)(`p`, {
                  children: X`Il Magistrato conduce l'udienza e tiene il telefono in mano fino al voto. Apri soltanto quando lo smartphone è nelle tue mani.`,
                }),
                (0, j.jsx)(`button`, {
                  className: `privacy-action`,
                  onClick: () => {
                    (setDiscReady(!0), ne(!0), se());
                  },
                  children: L(`imIt`, mg.name),
                }),
              ],
            });
          }
          if (H.view !== `hub` && hasMag) {
            let isVol = H.kind === `vol`,
              isBonus = H.kind === `bonus`,
              pool = isBonus ? oe.filter((x) => bonusPool.includes(x.id)) : free,
              sj = oe.find((x) => x.id === H.targetId),
              pendP = H.targetId === null ? oe.find((x) => x.id === H.pendingId) : null,
              pubTxt = (nm) =>
                isVol
                  ? X`Turno ${o}: ${nm} si è offerto volontario per testimoniare.`
                  : isBonus
                    ? X`Turno ${o}: il Magistrato interroga ${nm}, citato in una testimonianza.`
                    : X`Turno ${o}: il Magistrato interroga ${nm}.`,
              ttl = isVol
                ? X`Testimonianza volontaria`
                : isBonus
                  ? X`Interrogatorio aggiuntivo`
                  : X`Interrogatorio`,
              hh = isVol
                ? X`Ascolta il volontario.`
                : isBonus
                  ? X`Interroga uno dei nominati.`
                  : X`Interroga un cittadino.`,
              help = isVol
                ? X`Seleziona il cittadino che si offre di testimoniare: gli altri giocatori vengono nascosti e il suo dossier si apre subito.`
                : isBonus
                  ? X`Nella testimonianza sono emersi altri nomi: puoi interrogare una sola persona tra quelle citate. Quando la selezioni, gli altri vengono nascosti e il suo dossier si apre subito.`
                  : X`Seleziona il cittadino che vuoi interrogare: gli altri giocatori vengono nascosti e il suo dossier si apre subito.`;
            if (H.gate && sj) {
              if (H.gate === `hand`)
                return (0, j.jsxs)(`main`, {
                  className: `privacy-page page-enter`,
                  children: [
                    (0, j.jsx)(`div`, {
                      className: `privacy-icon`,
                      children: (0, j.jsx)(xt, { size: 34 }),
                    }),
                    (0, j.jsx)(`p`, { className: `eyebrow`, children: X`SCHERMATA COPERTA` }),
                    (0, j.jsxs)(`h1`, {
                      children: [
                        X`Consegna il telefono a`,
                        (0, j.jsx)(`br`, {}),
                        (0, j.jsx)(`span`, { children: sj.name }),
                      ],
                    }),
                    (0, j.jsx)(`p`, {
                      children: H.resumeRecap
                        ? X`Deve rileggere il suo riepilogo privato prima di proseguire. Apri soltanto quando lo smartphone è nelle tue mani.`
                        : X`Deve leggere un messaggio riservato prima dell'interrogatorio. Apri soltanto quando lo smartphone è nelle tue mani.`,
                    }),
                    (0, j.jsx)(`button`, {
                      className: `privacy-action`,
                      onClick: () => {
                        (setH({ gate: H.resumeRecap ? `recap` : `msg` }), se());
                      },
                      children: L(`imIt`, sj.name),
                    }),
                  ],
                });
              if (H.gate === `back`) {
                let mgb = oe.find((x) => x.id === magistrateId);
                return (0, j.jsxs)(`main`, {
                  className: `privacy-page page-enter`,
                  style: { background: `var(--blue-dark)` },
                  children: [
                    (0, j.jsx)(`div`, { className: `privacy-icon`, children: (0, j.jsx)(yt, { size: 34 }) }),
                    (0, j.jsx)(`p`, { className: `eyebrow`, children: X`SCHERMATA COPERTA` }),
                    (0, j.jsxs)(`h1`, {
                      children: [
                        X`Restituisci il telefono al Magistrato`,
                        (0, j.jsx)(`br`, {}),
                        (0, j.jsx)(`span`, { style: { color: `var(--gold)` }, children: mgb ? mgb.name : `` }),
                      ],
                    }),
                    (0, j.jsx)(`p`, {
                      children: X`Il Magistrato conduce l'udienza e tiene il telefono in mano fino al voto. Apri soltanto quando lo smartphone è nelle tue mani.`,
                    }),
                    (0, j.jsx)(`button`, {
                      className: `privacy-action`,
                      onClick: () => {
                        (setH({ gate: null, open: !0, resumeRecap: !1 }), se());
                      },
                      children: L(`imIt`, mgb ? mgb.name : ``),
                    }),
                  ],
                });
              }
              if (H.gate === `recap`)
                return (0, j.jsxs)(`main`, {
                  className: `action-page page-enter ${rc(sj)}`,
                  children: [
                    (0, j.jsx)(`p`, { className: `eyebrow`, children: X`RIEPILOGO PERSONALE · ` + sj.name }),
                    (0, j.jsx)(`h2`, {
                      style: {
                        fontFamily: `var(--font-display)`,
                        fontSize: `2rem`,
                        letterSpacing: `-.04em`,
                        lineHeight: 1.05,
                        margin: `6px 0 8px`,
                        fontWeight: 400,
                      },
                      children: X`Prima di proseguire, ricordati…`,
                    }),
                    (0, j.jsx)(`p`, {
                      className: `action-help`,
                      children: X`Solo tu vedi questa schermata: copri lo schermo.`,
                    }),
                    recapPersonal(sj),
                    (0, j.jsxs)(`button`, {
                      className: `dark-action`,
                      onClick: () => {
                        (setRecapPending((l) => l.filter((z) => z !== sj.id)),
                          setH({ gate: sj.blackmail && sj.blackmail.round === o ? `msg` : `back` }),
                          se());
                      },
                      children: [L(`gotIt`), ` `, (0, j.jsx)(A, { size: 20 })],
                    }),
                  ],
                });
              let bm = sj.blackmail && sj.blackmail.round === o ? sj.blackmail : null;
              return (0, j.jsxs)(`main`, {
                className: `vote-page page-enter rc-city`,
                children: [
                  (0, j.jsx)(`p`, { className: `eyebrow`, children: X`MESSAGGIO RISERVATO · ` + sj.name }),
                  bm
                    ? blackmailNote(bm)
                    : (0, j.jsx)(`p`, {
                        className: `action-help`,
                        children: X`Nessun messaggio riservato per te.`,
                      }),
                  (0, j.jsx)(`p`, {
                    className: `action-help`,
                    children: X`Poi restituisci il telefono al Magistrato.`,
                  }),
                  (0, j.jsxs)(`button`, {
                    className: `dark-action`,
                    onClick: () => {
                      (H.resumeRecap ? setH({ gate: `back` }) : setH({ gate: null, open: !0 }), se());
                    },
                    children: [L(`gotIt`), ` `, (0, j.jsx)(A, { size: 20 })],
                  }),
                ],
              });
            }
            return (0, j.jsxs)(`main`, {
              className: `vote-page page-enter`,
              children: [
                (0, j.jsx)(`p`, {
                  className: `eyebrow`,
                  children: X`TRIBUNALE · ` + ttl.toUpperCase(),
                }),
                (0, j.jsx)(`h1`, { children: hh }),
                (0, j.jsx)(`p`, { className: `action-help`, children: help }),
                (0, j.jsxs)(`p`, {
                  className: `action-help`,
                  style: {
                    fontFamily: `var(--font-condensed)`,
                    letterSpacing: `.08em`,
                    textTransform: `uppercase`,
                  },
                  children: [X`Tempo consigliato · `, tm, `:`, ts],
                }),
                !isVol &&
                  (0, j.jsxs)(`button`, {
                    className: `secondary-action`,
                    style: { marginBottom: `24px` },
                    onClick: () => setQOpen(!0),
                    children: [(0, j.jsx)(yt, { size: 18 }), L(`hintsInterrBtn`)],
                  }),
                H.targetId === null
                  ? (0, j.jsx)(It, {
                      label: isVol ? X`Chi sta testimoniando?` : X`Chi viene interrogato?`,
                      players: pool,
                      selected: H.pendingId ?? null,
                      onSelect: (z) => setH({ pendingId: z }),
                    })
                  : (0, j.jsx)(It, {
                      label: isVol ? X`Sta testimoniando` : X`Viene interrogato`,
                      players: oe.filter((x) => x.id === H.targetId),
                      selected: H.targetId,
                      disabled: !0,
                      onSelect: () => {},
                    }),
                sj &&
                  H.open &&
                  (0, j.jsxs)(j.Fragment, {
                    children: [
                      (0, j.jsxs)(`div`, {
                        className: `secret-result tone-blue`,
                        children: [
                          (0, j.jsx)(vt, { size: 20 }),
                          (0, j.jsx)(`span`, { children: `${sj.name}: ${H.result}` }),
                        ],
                      }),
                      (0, j.jsx)(`p`, {
                        className: `action-help`,
                        style: { whiteSpace: `pre-line` },
                        children: isVol
                          ? X`Ascolta la testimonianza e raccogli la sua deposizione nel suo fascicolo (non puoi fare altre domande).\nLeggi il suo fascicolo e indica se la sua testimonianza ti sembra veritiera o discutibile, prendi nota dei nomi menzionati nella testimonianza.`
                          : X`Puoi fare tutte le domande che vuoi per scoprire la verità. Apri il suo dossier e conduci l'interrogatorio.\nSe l'interrogato non parla clicca il tasto «Facoltà di non rispondere», altrimenti prenditi nota dei nomi che ha menzionato e della sua credibilità.`,
                      }),
                      (0, j.jsxs)(`div`, {
                        className: `segmented`,
                        "aria-label": X`Valutazione della testimonianza`,
                        style: {
                          gridTemplateColumns: isVol
                            ? `repeat(2,minmax(0,1fr))`
                            : H.cred === `facolta`
                              ? `minmax(0,1fr)`
                              : `repeat(3,minmax(0,1fr))`,
                        },
                        children: [
                          !isVol &&
                            (0, j.jsx)(`button`, {
                              className: H.cred === `facolta` ? `active` : ``,
                              style: { letterSpacing: `.03em`, fontSize: `.8rem`, lineHeight: 1.15 },
                              onClick: () =>
                                setH({ cred: H.cred === `facolta` ? null : `facolta`, names: [] }),
                              children: L(`silent`),
                            }),
                          H.cred !== `facolta` &&
                            (0, j.jsx)(`button`, {
                              className: H.cred === `veritiera` ? `active` : ``,
                              onClick: () => setH({ cred: `veritiera` }),
                              children: L(`credible`),
                            }),
                          H.cred !== `facolta` &&
                            (0, j.jsx)(`button`, {
                              className: H.cred === `discutibile` ? `active` : ``,
                              onClick: () => setH({ cred: `discutibile` }),
                              children: L(`notCredible`),
                            }),
                        ],
                      }),
                      H.cred !== `facolta` &&
                      (0, j.jsx)(Nm, {
                        label: X`Nomi citati nelle dichiarazioni (se ce ne sono)`,
                        players: oe.filter((x) => x.id !== sj.id),
                        selected: H.names,
                        onToggle: (z) =>
                          setH({
                            names: H.names.includes(z)
                              ? H.names.filter((q) => q !== z)
                              : [...H.names, z],
                          }),
                      }),
                      H.cred !== `facolta` &&
                        !isBonus &&
                        !H.bonusDone &&
                        (0, j.jsx)(`p`, {
                          className: `action-help`,
                          children: X`Se citi altri nomi, guadagni un interrogatorio aggiuntivo da scegliere tra le persone citate.`,
                        }),
                      (0, j.jsxs)(`button`, {
                        className: `dark-action`,
                        style: { marginTop: `18px` },
                        disabled: H.cred === null,
                        onClick: saveDossier,
                        children: [L(`saveDossier`), (0, j.jsx)(A, { size: 20 })],
                      }),
                    ],
                  }),
                !H.open &&
                  (0, j.jsx)(`button`, {
                    className: `quiet-reset`,
                    style: { marginTop: `18px` },
                    onClick: backToHub,
                    children: X`Torna al tribunale`,
                  }),
                pendP &&
                  (0, j.jsx)(`div`, {
                    className: `modal-backdrop`,
                    role: `presentation`,
                    onClick: () => setH({ pendingId: null }),
                    children: (0, j.jsxs)(`section`, {
                      className: `rules-modal`,
                      role: `alertdialog`,
                      "aria-modal": `true`,
                      "aria-label": X`Conferma selezione`,
                      onClick: (z) => z.stopPropagation(),
                      children: [
                        (0, j.jsx)(`p`, { className: `eyebrow`, children: X`CONFERMA` }),
                        (0, j.jsx)(`h2`, {
                          style: {
                            fontFamily: `var(--font-display)`,
                            fontSize: `2rem`,
                            fontWeight: 400,
                            letterSpacing: `-.04em`,
                            margin: 0,
                            lineHeight: 1.05,
                          },
                          children: X`Aprire il dossier di ${pendP.name}?`,
                        }),
                        (0, j.jsx)(`p`, {
                          className: `action-help`,
                          style: { margin: `16px 0 24px` },
                          children: X`Una volta aperto il dossier, ${pendP.name} non potrà più essere cambiato e gli altri giocatori verranno nascosti.`,
                        }),
                        (0, j.jsxs)(`div`, {
                          style: { display: `grid`, gap: `16px` },
                          children: [
                            (0, j.jsxs)(`button`, {
                              className: `primary-action`,
                              onClick: () => {
                                pub(pubTxt(pendP.name));
                                let needsRecap = recapPending.includes(pendP.id);
                                setH({
                                  targetId: pendP.id,
                                  pendingId: null,
                                  open: !needsRecap,
                                  gate: needsRecap ? `hand` : null,
                                  resumeRecap: needsRecap,
                                  result: dossierResult(pendP.id),
                                });
                                se();
                              },
                              children: [L(`openDossier`), (0, j.jsx)(A, { size: 20 })],
                            }),
                            (0, j.jsx)(`button`, {
                              className: `secondary-action`,
                              onClick: () => setH({ pendingId: null }),
                              children: L(`changePlayer`),
                            }),
                          ],
                        }),
                      ],
                    }),
                  }),
                qModal,
              ],
            });
          }
          let st = [
            H.volDone && X`Testimonianza volontaria: ascoltata.`,
            H.intDone && X`Interrogatorio: svolto.`,
            H.bonusDone && X`Interrogatorio aggiuntivo: svolto.`,
          ]
            .filter(Boolean)
            .join(` `);
          return (0, j.jsxs)(`main`, {
            className: `discussion-page page-enter`,
            children: [
              (0, j.jsx)(`p`, {
                className: `eyebrow`,
                children: X`TRIBUNALE · DISCUSSIONE APERTA`,
              }),
              (0, j.jsx)(`h1`, { children: X`Guardatevi negli occhi.` }),
              (0, j.jsxs)(`div`, {
                className: `timer-ring ${S <= 20 ? `urgent` : ``}`,
                role: `button`,
                tabIndex: 0,
                "aria-label": X`Clicca il timer per mettere in pausa o riprendere`,
                style: { cursor: `pointer`, userSelect: `none`, opacity: te ? 1 : 0.55, marginBottom: `14px` },
                onClick: () => ne((z) => !z),
                onKeyDown: (z) => {
                  (z.key === `Enter` || z.key === ` `) && (z.preventDefault(), ne((q) => !q));
                },
                children: [
                  (0, j.jsx)(gt, { size: 26 }),
                  (0, j.jsxs)(`strong`, { children: [tm, `:`, ts] }),
                  (0, j.jsx)(`span`, { children: te ? X`tempo consigliato` : X`in pausa` }),
                ],
              }),
              (0, j.jsx)(`p`, {
                className: `action-help`,
                style: { margin: `0 0 22px`, fontSize: `.8rem`, textAlign: `center` },
                children: X`Clicca il timer per mettere in pausa o riprendere`,
              }),
              (0, j.jsx)(`p`, {
                className: `discussion-prompt`,
                children: X`Accusate, difendetevi, mentite se necessario ma la verità è che nessuno vuole andare in prigione.`,
              }),
              hasMag &&
                box(
                  yt,
                  X`Il Magistrato conduce l'udienza`,
                  X`Il Magistrato deve chiedere se ci sono cittadini che vogliono deporre una testimonianza.`,
                ),
              hasMag &&
                (() => {
                  let mgp = i.find((x) => x.id === magistrateId);
                  return mgp && mgp.blackmail && mgp.blackmail.round === o
                    ? magistrateBlackmailNote(mgp.blackmail)
                    : null;
                })(),
              hasMag &&
                (0, j.jsxs)(`div`, {
                  style: { marginTop: `18px`, textAlign: `left` },
                  children: [
                    (0, j.jsx)(`p`, { className: `eyebrow`, children: X`SOSPETTI DELLA NOTTE` }),
                    (0, j.jsx)(`p`, {
                      className: `action-help`,
                      style: { margin: `0 0 10px` },
                      children: X`Solo tu vedi questi sospetti e i dossier già raccolti. Usali per decidere chi interrogare in tribunale.`,
                    }),
                    Object.entries(f.suspicions).length > 0
                      ? (0, j.jsx)(`div`, {
                          className: `event-stack`,
                          children: Object.entries(f.suspicions).map(([sid, tg], r) =>
                            (0, j.jsxs)(
                              `div`,
                              {
                                className: `event-row`,
                                children: [
                                  (0, j.jsx)(Tt, { size: 18 }),
                                  (0, j.jsx)(`p`, {
                                    children: [
                                      (0, j.jsx)(`strong`, { key: `n`, children: ce(Number(sid)) }),
                                      tg === null
                                        ? X` ha scelto «${L(`susNo`)}» (nessun sospetto)`
                                        : X` sospetta di ${ce(tg)}`,
                                    ],
                                  }),
                                ],
                              },
                              `sosp-${r}`,
                            ),
                          ),
                        })
                      : (0, j.jsx)(`p`, {
                          className: `action-help`,
                          children: X`Nessun sospetto raccolto questa notte.`,
                        }),
                    (0, j.jsx)(`div`, { style: { marginTop: `10px` }, children: dossierSummary() }),
                  ],
                }),
              hasMag &&
                (0, j.jsxs)(`div`, {
                  style: wrap,
                  children: [
                    (0, j.jsx)(`button`, {
                      className: `dark-action`,
                      style: { marginTop: 0 },
                      disabled: H.volDone || H.intDone || free.length === 0,
                      onClick: () => openHearing(`vol`),
                      children: L(`listenVol`),
                    }),
                    (0, j.jsx)(`button`, {
                      className: `primary-action blue-action`,
                      disabled: H.volDone || H.intDone || free.length === 0,
                      onClick: () => openHearing(`int`),
                      children: L(`pickCitizen`),
                    }),
                    bonusAvail &&
                      box(
                        vt,
                        X`Nuovi nomi emersi`,
                        X`Dalle testimonianze sono emersi altri nomi: il Magistrato guadagna un interrogatorio aggiuntivo, da scegliere tra le persone citate.`,
                      ),
                    bonusAvail &&
                      (0, j.jsx)(`button`, {
                        className: `outline-action`,
                        onClick: () => openHearing(`bonus`),
                        children: L(`askNamed`),
                      }),
                  ],
                }),
              hasMag &&
                !H.volDone &&
                !H.intDone &&
                (0, j.jsx)(`p`, {
                  className: `action-help`,
                  style: { marginTop: `4px` },
                  children: X`Il Magistrato sceglie una sola strada per turno: ascoltare un volontario oppure interrogare direttamente un cittadino.`,
                }),
              hasMag &&
                st &&
                (0, j.jsx)(`p`, {
                  className: `action-help`,
                  style: { marginTop: `18px` },
                  children: st,
                }),
              interrogationLog.length > 0 &&
                (0, j.jsx)(`div`, {
                  className: `event-stack`,
                  children: interrogationLog.map((z, k) =>
                    (0, j.jsxs)(
                      `div`,
                      {
                        className: `event-row`,
                        children: [(0, j.jsx)(yt, { size: 18 }), (0, j.jsx)(`p`, { children: z })],
                      },
                      `interrogatorio-${k}`,
                    ),
                  ),
                }),
              hasMag &&
                (0, j.jsxs)(`div`, {
                  style: {
                    marginTop: `30px`,
                    paddingTop: `22px`,
                    borderTop: `1px solid rgba(26,26,26,.25)`,
                  },
                  children: [
                    (0, j.jsx)(`p`, {
                      className: `eyebrow`,
                      children: X`PRIMA DEL VOTO · SUGGERIMENTO ALLA GIURIA`,
                    }),
                    (0, j.jsx)(`p`, {
                      className: `action-help`,
                      style: { marginBottom: `16px` },
                      children: X`Il Magistrato non vota: indica il sospettato principale in base alle indagini condotte. Il suggerimento sarà mostrato a tutti all'inizio delle votazioni, ma puoi anche non suggerire nessuno.`,
                    }),
                    (0, j.jsx)(Dq, {
                      q: X`Segna il primo sospetto delle tue indagini.`,
                      a: L(`magYes`),
                      b: L(`magNo`),
                      mode:
                        typeof magSug == `number` || (magSug === void 0 && vyf === magistrateId)
                          ? `yes`
                          : magSug === null
                            ? `no`
                            : null,
                      players: oe.filter((x) => x.id !== magistrateId),
                      selected: typeof magSug == `number` ? magSug : null,
                      listLabel: X`Il tuo suggerimento`,
                      onA: () => {
                        magSug === null && setMagSug(void 0);
                        setVyf(magistrateId);
                      },
                      onB: () => {
                        setMagSug(null);
                        setVyf(null);
                      },
                      onSelect: (z) => setMagSug(z),
                    }),
                  ],
                }),
              (0, j.jsxs)(`div`, {
                className: `timer-actions`,
                style: { gridTemplateColumns: `1fr` },
                children: [
                  (0, j.jsxs)(`button`, {
                    className: `primary-action gold-action`,
                    disabled: hasMag && magSug === void 0,
                    onClick: he,
                    children: [L(`startVotes`), (0, j.jsx)(A, { size: 20 })],
                  }),
                ],
              }),
            ],
          });
        })(),
      e === `votePass` &&
        (() => {
          if (voterId === null) return votePickPage();
          if (!T) return null;
          let e = T.blackmail?.round === o ? T.blackmail : null;
          return (0, j.jsxs)(`main`, {
            className: `vote-page page-enter ${rc(T)}`,
            children: [
              (0, j.jsxs)(`p`, {
                className: `eyebrow`,
                children: [
                  T.id === magistrateId ? X`SUGGERIMENTO DEL MAGISTRATO · ` : X`SCHEDA SEGRETA · `,
                  T.name,
                ],
              }),
              (0, j.jsx)(`h1`, {
                children:
                  T.id === magistrateId
                    ? X`Chi dovrebbe andare in prigione?`
                    : X`Chi deve andare in prigione?`,
              }),
              reminders(T, { bossMsg: `vote` }),
              T.id === magistrateId &&
                (0, j.jsxs)(j.Fragment, {
                  children: [
                    (0, j.jsx)(`p`, {
                      className: `action-help`,
                      children: X`Il Magistrato non vota: dai un'idea in base alle indagini che hai condotto, scegliendo tra i giocatori ancora in gioco. Puoi anche non suggerire nessuno con «${L(`magNo`)}»: poi sarà la giuria a decidere. Il tuo suggerimento sarà mostrato a tutti prima del loro voto.`,
                    }),
                    dossierSummary(),
                  ],
                }),
              T.id !== magistrateId &&
                oe.some((z) => z.id === magistrateId) &&
                y[magistrateId] !== void 0 &&
                (0, j.jsxs)(`div`, {
                  className: `mag-note`,
                  children: [
                    (0, j.jsx)(`span`, {
                      children: X`NOTA DEL MAGISTRATO · ` + ce(magistrateId).toUpperCase(),
                    }),
                    (0, j.jsx)(`strong`, {
                      children:
                        y[magistrateId] === null
                          ? X`Non suggerisce nessuno.`
                          : X`Suggerisce di mandare in prigione ${ce(y[magistrateId])}.`,
                    }),
                  ],
                }),
              e && blackmailNote(e),
              bossMsgBtn(`vote`),
              (0, j.jsx)(Dq, {
                q:
                  T.id === magistrateId
                    ? X`Segna il primo sospetto delle tue indagini.`
                    : X`Votazione, chi manderesti in prigione?`,
                a: T.id === magistrateId ? L(`magYes`) : L(`voteYes`),
                b: T.id === magistrateId ? L(`magNo`) : L(`voteNo`),
                mode:
                  typeof x == `number` || (x === void 0 && vyf === T.id)
                    ? `yes`
                    : x === null
                      ? `no`
                      : null,
                players: le(T),
                tags: nameTags(T, `vote`),
                selected: typeof x == `number` ? x : null,
                listLabel: T.id === magistrateId ? X`Il tuo suggerimento` : X`Il tuo voto`,
                onA: () => {
                  x === null && ee(void 0);
                  setVyf(T.id);
                },
                onB: () => {
                  ee(null);
                  setVyf(null);
                },
                onSelect: (z) => ee(z),
              }),
              (0, j.jsxs)(`button`, {
                className: `dark-action`,
                disabled: x === void 0,
                onClick: () => ge(x ?? null),
                children: [L(`done`) + ` `, (0, j.jsx)(A, { size: 20 })],
              }),
            ],
          });
        })(),
      e === `voteResult` &&
        ke(
          X`La Giuria ha deciso.`,
          re ? X`Scopri come finisce` : policePending ? X`Procedi` : L(`nextRound`),
          afterVerdict,
        ),
      e === `policeElectionResult` &&
        ke(X`Un nuovo Poliziotto è in servizio.`, L(`nextRound`), ye),
      e === `policeElectionPass` &&
        (() => {
          if (!u) return we(`polizia`);
          if (!T) return null;
          let pool = oe.filter((q) => q.id !== magistrateId);
          return (0, j.jsxs)(`main`, {
            className: `vote-page page-enter ${rc(T)}`,
            children: [
              (0, j.jsxs)(`p`, {
                className: `eyebrow`,
                children: [X`NOMINA RISERVATA · `, T.name],
              }),
              (0, j.jsx)(`h1`, { children: X`Chi sarà il nuovo Poliziotto?` }),
              (0, j.jsx)(`p`, {
                children: X`Il Poliziotto è stato arrestato. Scegli in segreto chi prenderà il suo posto: lo scoprirà all'inizio della prossima notte. Scegli con attenzione: non tutti sono ciò che sembrano.`,
              }),
              reminders(T, { witness: !1 }),
              (0, j.jsx)(It, {
                label: X`Il nuovo Poliziotto`,
                players: pool,
                selected: typeof x == `number` ? x : null,
                onSelect: (q) => ee(q),
              }),
              (0, j.jsxs)(`button`, {
                className: `dark-action`,
                disabled: typeof x != `number`,
                onClick: () => confirmPolice(x),
                children: [L(`done`) + ` `, (0, j.jsx)(A, { size: 20 })],
              }),
            ],
          });
        })(),
      e === `gameOver` &&
        (() => {
          let mgp = i.find((x) => x.id === magistrateId),
            mafElect =
              re === `Mafia` &&
              cfg.mafia === `elect` &&
              !!mgp &&
              (mgp.role === `Boss` || mgp.role === `Mafioso`),
            bossOnly = re !== `Mafia` && re !== `Stallo` && cfg.justice === `boss`,
            kind = re === `Mafia` ? `mafia-wins` : re === `Stallo` ? `stalemate` : `law-wins`,
            act = i.filter((x) => x.status === `active`),
            mm = act.filter((x) => x.role === `Boss` || x.role === `Mafioso`).length,
            cc = act.length - mm,
            headline =
              re === `Mafia`
                ? X`La Mafia domina la città.`
                : re === `Stallo`
                  ? X`Ultimo atto.`
                  : X`La giustizia trionfa sulla città.`,
            lines =
              re === `Mafia`
                ? mafElect
                  ? [
                      X`Un uomo della Mafia siede ora sul seggio del Magistrato.`,
                      X`La giustizia è finita nelle loro mani.`,
                    ]
                  : [
                      X`Non ci sono più cittadini onesti per strada.`,
                      X`Paura e omertà hanno preso il posto della giustizia.`,
                    ]
                : re === `Stallo`
                  ? [
                      X`Mafia e Giustizia coesistono da troppo tempo.`,
                      X`Questa diatriba non avrà fine prima della vostra vecchiaia.`,
                    ]
                  : bossOnly
                    ? [X`Il Boss è stato fermato.`, X`Senza il suo capo la Mafia è finita.`]
                    : [
                        X`Tutta la mafia è dietro le sbarre.`,
                        X`Nessuno teme più ricatti e autobomba.`,
                      ],
            detail =
              re === `Mafia`
                ? mafElect
                  ? X`${mgp.name} è stato eletto Magistrato.`
                  : mm > cc
                    ? X`Boss e scagnozzi sono in maggioranza: ${mm} contro ${cc} ancora in gioco.`
                    : X`Sono trascorsi sei turni senza che la Mafia venisse fermata (${mm} mafiosi contro ${cc} ancora in gioco).`
                : re === `Stallo`
                  ? X`Sei turni sono passati senza vincitori: ${mm} mafiosi contro ${cc} ancora in gioco.`
                  : bossOnly
                    ? X`Il Boss è fuori gioco: arrestato o morto in azione.`
                    : X`Nessun Boss o scagnozzo è rimasto in libertà.`;
          return (0, j.jsxs)(`main`, {
            className: `game-over extra-edition page-enter ${kind}`,
            children: [
              (0, j.jsx)(`p`, { className: `eyebrow`, children: X`EDIZIONE STRAORDINARIA` }),
              (0, j.jsx)(`div`, { className: `extra-rule`, "aria-hidden": `true` }),
              re === `Mafia`
                ? (0, j.jsx)(wt, { size: 46 })
                : re === `Stallo`
                  ? (0, j.jsx)(gt, { size: 46 })
                  : (0, j.jsx)(yt, { size: 46 }),
              (0, j.jsx)(`h1`, { children: headline }),
              (0, j.jsx)(`div`, {
                className: `extra-lines`,
                children: lines.map((ln, ix) => (0, j.jsx)(`p`, { children: ln }, `xl-${ix}`)),
              }),
              (0, j.jsx)(`div`, { className: `extra-rule`, "aria-hidden": `true` }),
              (0, j.jsx)(`p`, { className: `extra-detail`, children: detail }),
              (0, j.jsx)(`div`, {
                className: `reveal-list`,
                children: i.map((e) =>
                  (0, j.jsxs)(
                    `div`,
                    {
                      className:
                        (e.role === `Boss` || e.role === `Mafioso`
                          ? `reveal-mafia`
                          : e.role === `Magistrato` || e.role === `Poliziotto`
                            ? `reveal-law`
                            : `reveal-city`) + (e.status === `active` ? `` : ` reveal-out`),
                      children: [
                        (0, j.jsx)(`span`, { children: e.name }),
                        (0, j.jsx)(`strong`, { children: TT(e.role) }),
                        (0, j.jsx)(`small`, {
                          children:
                            e.status === `active`
                              ? X`In gioco`
                              : e.status === `dead`
                                ? X`Cimitero`
                                : X`Prigione`,
                        }),
                      ],
                    },
                    e.id,
                  ),
                ),
              }),
              (0, j.jsxs)(`button`, {
                className: `light-action`,
                onClick: be,
                children: [(0, j.jsx)(St, { size: 18 }), X` Nuova partita`],
              }),
            ],
          });
        })(),
      suspendModal(),
      bossMsgModal(),
      tipModal(),
      recapModal(),
      cnOffer &&
        cnPanel &&
        (0, j.jsx)(`div`, {
          className: `modal-backdrop`,
          role: `presentation`,
          children: (0, j.jsxs)(`section`, {
            className: `rules-modal`,
            role: `alertdialog`,
            "aria-modal": `true`,
            "aria-label": cnFromImport ? X`Partita importata` : X`Partita salvata`,
            children: [
              (0, j.jsx)(`div`, {
                className: `modal-head`,
                children: (0, j.jsxs)(`div`, {
                  children: [
                    (0, j.jsx)(`p`, {
                      className: `eyebrow`,
                      children: cnFromImport ? X`PARTITA IMPORTATA` : X`PARTITA IN SOSPESO`,
                    }),
                    (0, j.jsx)(`h2`, {
                      children: cnFromImport ? X`Riprendiamo da dove eravate?` : X`Riprendiamo da dove eri?`,
                    }),
                  ],
                }),
              }),
              (0, j.jsxs)(`div`, {
                style: { margin: `22px 0 18px`, display: `grid`, gap: `6px`, lineHeight: 1.45 },
                children: [
                  (0, j.jsxs)(`p`, {
                    style: { margin: 0 },
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Turno ` + (cnOffer.s.round || 1) + `/6` }),
                      ` · `,
                      CN_PHASES[cnOffer.s.phase] || cnOffer.s.phase,
                    ],
                  }),
                  (0, j.jsxs)(`p`, {
                    style: { margin: 0 },
                    children: [
                      cnOffer.s.players.filter((x) => x.status === `active`).length,
                      X` giocatori ancora in gioco su 8`,
                    ],
                  }),
                  (0, j.jsxs)(`p`, {
                    style: { margin: 0, opacity: 0.7, fontSize: `.88rem` },
                    children: [
                      X`Salvata il `,
                      new Date(cnOffer.t || Date.now()).toLocaleString(
                        lang === `en` ? `en-GB` : `it-IT`,
                        { dateStyle: `short`, timeStyle: `short` },
                      ),
                    ],
                  }),
                  cnOffer.s.phase === `secretPass` &&
                    (0, j.jsx)(`p`, {
                      style: { margin: `8px 0 0`, fontSize: `.88rem` },
                      children: X`Il giro delle azioni segrete ripartirà dall’inizio, così nessuna scelta resta a metà.`,
                    }),
                  (cnOffer.s.phase === `rolePass` ||
                    cnOffer.s.phase === `magistrateElectionPass` ||
                    cnOffer.s.phase === `policeElectionPass`) &&
                    (0, j.jsx)(`p`, {
                      style: { margin: `8px 0 0`, fontSize: `.88rem` },
                      children: X`Lo schermo resterà coperto finché il giocatore di turno non riprende il telefono.`,
                    }),
                ],
              }),
              cnOffer.s.phase !== `rolePass` &&
                (0, j.jsx)(`p`, {
                  className: `action-help`,
                  style: { margin: `0 0 18px` },
                  children: X`Prima di iniziare vedrete il riepilogo pubblico della partita e, a turno, quello riservato di ogni giocatore rimasto in gioco.`,
                }),
              cnFromImport &&
                cnLocalWarn &&
                (0, j.jsx)(`p`, {
                  className: `form-warning`,
                  style: { margin: `0 0 18px` },
                  children: X`Attenzione: la partita salvata su questo dispositivo verrà sostituita da quella importata.`,
                }),
              resumeOptions(),
              (0, j.jsxs)(`div`, {
                style: { display: `grid`, gap: `12px` },
                children: [
                  (0, j.jsxs)(`button`, {
                    className: `primary-action`,
                    disabled: !rsOk,
                    onClick: cnResume,
                    children: [L(`resumeGame`), ` `, (0, j.jsx)(A, { size: 20 })],
                  }),
                  (0, j.jsx)(`button`, {
                    className: `secondary-action`,
                    onClick: cnPanelClose,
                    children: L(`cancel`),
                  }),
                ],
              }),
            ],
          }),
        }),
      cnNewAsk &&
        cnOffer &&
        (0, j.jsx)(`div`, {
          className: `modal-backdrop`,
          role: `presentation`,
          onClick: () => setCnNewAsk(!1),
          children: (0, j.jsxs)(`section`, {
            className: `rules-modal`,
            role: `alertdialog`,
            "aria-modal": `true`,
            "aria-label": X`Iniziare una nuova partita?`,
            onClick: (z) => z.stopPropagation(),
            children: [
              (0, j.jsx)(`p`, { className: `eyebrow`, children: X`CONFERMA` }),
              (0, j.jsx)(`h2`, {
                style: {
                  fontFamily: `var(--font-display)`,
                  fontSize: `2rem`,
                  fontWeight: 400,
                  letterSpacing: `-.04em`,
                  margin: 0,
                  lineHeight: 1.05,
                },
                children: X`Iniziare una nuova partita?`,
              }),
              (0, j.jsx)(`p`, {
                className: `action-help`,
                style: { margin: `16px 0 24px` },
                children: X`La partita salvata su questo dispositivo verrà eliminata e non potrà essere recuperata.`,
              }),
              (0, j.jsxs)(`div`, {
                style: { display: `grid`, gap: `16px` },
                children: [
                  (0, j.jsx)(`button`, {
                    className: `dark-action`,
                    style: { marginTop: 0 },
                    onClick: cnConfirmNew,
                    children: X`Sì, elimina e inizia una nuova partita`,
                  }),
                  (0, j.jsx)(`button`, {
                    className: `secondary-action`,
                    onClick: () => setCnNewAsk(!1),
                    children: L(`cancel`),
                  }),
                ],
              }),
            ],
          }),
        }),
      ie &&
        (0, j.jsx)(`div`, {
          className: `modal-backdrop`,
          role: `presentation`,
          onClick: () => ae(!1),
          children: (0, j.jsxs)(`section`, {
            className: `rules-modal`,
            role: `dialog`,
            "aria-modal": `true`,
            "aria-label": X`Regole 2.0`,
            onClick: (e) => e.stopPropagation(),
            children: [
              (0, j.jsxs)(`div`, {
                className: `modal-head`,
                children: [
                  (0, j.jsxs)(`div`, {
                    children: [
                      (0, j.jsx)(`p`, { className: `eyebrow`, children: X`REGOLAMENTO 2.0` }),
                      (0, j.jsx)(`h2`, { children: X`Più gioco, meno attesa.` }),
                    ],
                  }),
                  (0, j.jsx)(`button`, {
                    onClick: () => ae(!1),
                    "aria-label": X`Chiudi`,
                    children: `×`,
                  }),
                ],
              }),
              (0, j.jsxs)(`ol`, {
                children: [
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Nessun conduttore umano.` }),
                      (0, j.jsx)(`span`, {
                        children: X`L’app assegna ruoli, conserva segreti e calcola gli esiti.`,
                      }),
                    ],
                  }),
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Occhi sempre aperti.` }),
                      (0, j.jsx)(`span`, {
                        children: X`È vietato guardare il display quando è in mano altrui.`,
                      }),
                    ],
                  }),
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Un unico giro segreto.` }),
                      (0, j.jsx)(`span`, {
                        children: X`Boss, Mafiosi, Magistrato, Polizia e Cittadini ricevono il telefono in sequenza in un solo passaggio: nessuno lo passa senza fare una scelta.`,
                      }),
                    ],
                  }),
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Una sola operazione mafiosa.` }),
                      (0, j.jsx)(`span`, {
                        children: X`Il Boss indica un bersaglio; uno solo dei due Mafiosi può attaccarlo o ricattarlo, oppure entrambi possono astenersi. Se il primo attacca con la Rivoltella, il secondo può unirsi al conflitto a fuoco (solo con la Rivoltella); Tritolo e Veleno restano azioni singole. Senza scagnozzi il Boss agisce da solo. Ricatto: il cittadino ricattato viene minacciato di fare il nome di un altro giocatore nelle votazioni e negli interrogatori, oppure di avvalersi della Facoltà di non rispondere. Attacco bonus: se il cittadino non rimane in silenzio e non fa il nome indicato, la Mafia guadagna un attacco bonus: il Boss può colpire di persona il disobbediente o il suo legame più caro, oppure affidare l’attacco a uno dei due scagnozzi, che potrà fare solo quello; l’altro agisce come sempre sul bersaglio normale.`,
                      }),
                    ],
                  }),
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Promemoria sempre visibili.` }),
                      (0, j.jsx)(`span`, {
                        children: X`Nei turni segreti e nelle fasi di voto il Boss rivede i suoi scagnozzi, i due Mafiosi rivedono l’altro scagnozzo (senza conoscere il Boss), il Magistrato rivede il Poliziotto e il testimone oculare rivede ciò che ha visto.`,
                      }),
                    ],
                  }),
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Un solo suggerimento.` }),
                      (0, j.jsx)(`span`, {
                        children: X`Di notte il Magistrato non apre fascicoli: consiglia soltanto alla Polizia chi proteggere. Il testimone oculare può inviare una soffiata alla Polizia e al Magistrato su chi secondo lui è in pericolo (se la Polizia ha già agito, la soffiata arriva troppo tardi e non cambia nulla). La Polizia sceglie chi proteggere tra il Magistrato, la persona indicata dal Magistrato e quella segnalata dal testimone, al massimo due, con una difesa per ciascuna: il Giubbotto ferma il conflitto a fuoco, il Cane cinofilo ferma Tritolo e Veleno, il Pattugliamento non ferma il Veleno e dà esiti casuali contro Rivoltella e Tritolo (con il Tritolo può far scoprire alla Polizia un membro della Mafia). Se la Mafia attacca il Poliziotto, con qualsiasi mezzo, l’esito è casuale: nel 50% dei casi l’attacco riesce, nel 25% uno scagnozzo viene arrestato, nel 25% il Poliziotto resta illeso perché scopre l’attacco in tempo.`,
                      }),
                    ],
                  }),
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Cittadini subito attivi.` }),
                      (0, j.jsx)(`span`, {
                        children: X`Ogni notte tutti i giocatori tranne il Magistrato indicano in segreto un sospetto o scelgono «${L(`susNo`)}» (nessun voto). Inoltre, a ogni turno un Cittadino viene sorteggiato come testimone oculare: assiste a un indizio parziale e sempre diverso sull’azione della Mafia (a volte il nome dell’esecutore, a volte solo il bersaglio, il metodo o il numero di attentatori), senza mai scoprire chi è il Boss.`,
                      }),
                    ],
                  }),
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Il Magistrato conduce l'udienza.` }),
                      (0, j.jsx)(`span`, {
                        children: X`Cinque minuti di discussione pubblica, con il telefono in mano al Magistrato. Il Magistrato chiede se qualcuno vuole deporre: può scegliere di ascoltare un volontario oppure di interrogare direttamente un cittadino a sua scelta (non entrambi nello stesso turno). Selezionato il giocatore e confermata la scelta, gli altri vengono nascosti e il suo dossier si apre subito. Nel dossier il Magistrato può scoprire legami con la Mafia, quando il giocatore o il suo legame più caro è un malavitoso. Testimonianza di un volontario: il Magistrato ascolta e raccoglie la deposizione nel fascicolo senza poter fare altre domande, poi indica se la testimonianza gli sembra veritiera o discutibile e annota i nomi citati. Interrogatorio: il Magistrato può fare tutte le domande che vuole al cittadino scelto per scoprire la verità; se l'interrogato non parla, segna «Facoltà di non rispondere», altrimenti annota la sua credibilità e i nomi citati. Solo se vengono fatti altri nomi guadagna un interrogatorio aggiuntivo, da scegliere tra le persone citate.`,
                      }),
                    ],
                  }),
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Ricambio del Magistrato.` }),
                      (0, j.jsx)(`span`, {
                        children: X`Ogni volta che il Magistrato muore o finisce in prigione, la comunità ne elegge subito uno nuovo: può diventare Magistrato qualsiasi giocatore rimasto in gioco, anche un Mafioso o il Boss (Magistrato corrotto), che continua a svolgere anche il suo ruolo mafioso. Nell’elezione il Boss vota prima dei suoi scagnozzi e può indicare loro, con il messaggio ai Mafiosi, il nome da votare.`,
                      }),
                    ],
                  }),
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Ricambio del Poliziotto.` }),
                      (0, j.jsx)(`span`, {
                        children: cfg.newPolice
                          ? X`Se il Poliziotto viene arrestato, la cronaca denuncia lo scandalo del poliziotto corrotto e il Magistrato sceglie in segreto il sostituto tra i giocatori rimasti in gioco: la persona scelta lo scopre all’inizio della notte successiva. Se il prescelto è un Mafioso o il Boss, resta al servizio della Mafia e, da poliziotto corrotto, non protegge nessuno. Se il Poliziotto muore, nessuno lo sostituisce.`
                          : X`Se il Poliziotto viene arrestato, la cronaca denuncia lo scandalo ma nessuno lo sostituisce. Se il Poliziotto muore, nessuno lo sostituisce.`,
                      }),
                    ],
                  }),
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Voto privato.` }),
                      (0, j.jsx)(`span`, {
                        children: X`Il Magistrato non vota: a fine udienza, prima di aprire le votazioni, suggerisce, in base alle indagini condotte, chi andrebbe arrestato tra i giocatori ancora in gioco (può anche non suggerire nessuno) e la sua nota è visibile a tutti mentre votano. Alle votazioni il Magistrato passa il telefono al giocatore alla sua destra (nel turno successivo alla sinistra, alternando il verso a ogni turno): chi lo riceve indica il proprio nome, vota in segreto e lo passa al successivo. Parità significa nessun arresto.`,
                      }),
                    ],
                  }),
                  (0, j.jsxs)(`li`, {
                    children: [
                      (0, j.jsx)(`strong`, { children: X`Vittoria e sostituzioni.` }),
                      (0, j.jsx)(`span`, {
                        children: [
                          cfg.mafia === `elect`
                            ? X`La Mafia vince quando il Boss o un mafioso viene eletto Magistrato.`
                            : X`La Mafia vince quando Boss e scagnozzi sono più numerosi di Cittadini.`,
                          cfg.justice === `boss`
                            ? X`La giustizia trionfa quando il Boss viene arrestato o muore in azione.`
                            : X`La giustizia trionfa quando tutta la mafia è dietro le sbarre.`,
                          cfg.justice === `boss`
                            ? ``
                            : cfg.newBoss
                              ? X`Se il Boss viene arrestato, uno scagnozzo diventa il nuovo Boss.`
                              : X`Se il Boss viene arrestato non viene sostituito: senza Boss la Mafia non può più agire.`,
                        ]
                          .filter(Boolean)
                          .join(` `),
                      }),
                    ],
                  }),
                ],
              }),
              (0, j.jsx)(`button`, {
                className: `primary-action`,
                onClick: () => ae(!1),
                children: L(`gotIt`),
              }),
            ],
          }),
        }),
    ],
  });
}

