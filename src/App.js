import React, { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';

function App() {
  const [activeAgent, setActiveAgent] = useState('trader');
  const [status, setStatus] = useState('idle');
  const [code, setCode] = useState(`agent Trader {
  llm: "gpt4o-mini";
  tools: [yfinance];

  loop until profit > 0.1:
      analyze = "AAPL uptrend?";
      confidence = 0.87;
      execute "BUY AAPL";
      profit += 0.05;
}`);
  const [output, setOutput] = useState('');
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantOutput, setAssistantOutput] = useState('');
  const studioRef = useRef(null);

  const scrollToStudio = () => {
    if (studioRef.current) {
      studioRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const loadTemplate = (type) => {
    setActiveAgent(type);
    setOutput('');
    setStatus('idle');

    if (type === 'trader') {
      setCode(`agent Trader {
  llm: "gpt4o-mini";
  tools: [yfinance];

  loop until profit > 0.1:
      analyze = "AAPL uptrend?";
      confidence = 0.87;
      execute "BUY AAPL";
      profit += 0.05;
}`);
    } else if (type === 'pentest') {
      setCode(`agent Pentest {
  target: "192.168.1.100";
  tools: [nmap, sqlmap];

  loop until report_done:
      scan_ports();
      find_vulns();
      generate_report();
}`);
    }
  };

  const runNeuroLang = () => {
    setStatus('running');
    setOutput('');

    const agentNameMatch = code.match(/agent\s+(\w+)/);
    const agentName = agentNameMatch ? agentName[1] || agentNameMatch[1] : 'Agent';

    // Pentest
    if (/agent\s+Pentest/i.test(code)) {
      const targetMatch = code.match(/target\s*:\s*"([^"]+)"/);
      const target = targetMatch ? targetMatch[1] : '192.168.0.1';

      setOutput(prev => prev + `🛡️ Pentest agent: ${agentName}\n`);
      setOutput(prev => prev + `Target: ${target}\n\n`);

      const reportLine = `✔ Pentest finished. Report: /reports/pentest_${Date.now()}.txt`;

      const steps = [
        `> nmap -sV ${target}`,
        `22/tcp open  ssh`,
        `80/tcp open  http`,
        `443/tcp open https`,
        `> sqlmap --url="http://${target}/login" --risk=3`,
        `! Possible SQL injection in parameter "user"`,
        reportLine
      ];

      let i = 0;
      const step = () => {
        if (i < steps.length) {
          setOutput(prev => prev + steps[i] + '\n');
          i++;
          setTimeout(step, 800);
        } else {
          setStatus('done');
        }
      };
      step();
      return;
    }

    // Trader
    const buyMatch = code.match(/BUY\s+([A-Z]+)/);
    const ticker = buyMatch ? buyMatch[1] : 'AAPL';

    const profitMatch = code.match(/profit\s*>\s*([0-9.]+)/);
    const targetProfit = profitMatch ? parseFloat(profitMatch[1]) : 0.12;

    setOutput(prev => prev + `💹 Trading agent: ${agentName}\n`);
    setOutput(prev => prev + `Symbol: ${ticker}\n`);
    setOutput(prev => prev + `Target profit: ${targetProfit}\n\n`);

    let profit = 0;
    let stepNum = 1;

    const step = () => {
      if (profit < targetProfit) {
        profit += 0.04;
        const action = stepNum % 2 === 1 ? `BUY ${ticker}` : `SELL ${ticker}`;
        setOutput(prev => prev + `#${stepNum}  ${action}\nProfit: ${profit.toFixed(2)}\n\n`);
        stepNum++;
        setTimeout(step, 800);
      } else {
        setOutput(prev => prev + `✔ Target reached. Final profit: ${profit.toFixed(2)}\n`);
        setStatus('done');
      }
    };

    step();
  };

  const askAssistant = () => {
    const text = assistantInput.trim();
    if (!text) return;

    let suggestion = '';
    if (/пентест/i.test(text) || /pentest/i.test(text)) {
      suggestion = `agent Pentest {
  target: "192.168.1.100";
  tools: [nmap, sqlmap];

  loop until report_done:
      scan_ports();
      find_vulns();
      generate_report();
}`;
      setActiveAgent('pentest');
    } else if (/крипто/i.test(text) || /crypto/i.test(text)) {
      suggestion = `agent CryptoTrader {
  llm: "gpt4o-mini";
  tools: [binance_api];

  loop until profit > 0.2:
      analyze = "BTCUSDT trend?";
      confidence = 0.9;
      execute "BUY BTC";
      profit += 0.04;
}`;
      setActiveAgent('trader');
    } else if (/трейд/i.test(text) || /trade|trader/i.test(text)) {
      suggestion = `agent Trader {
  llm: "gpt4o-mini";
  tools: [yfinance];

  loop until profit > 0.15:
      analyze = "AAPL trend?";
      confidence = 0.85;
      execute "BUY AAPL";
      profit += 0.05;
}`;
      setActiveAgent('trader');
    } else {
      suggestion = `agent Helper {
  llm: "gpt4o-mini";
  tools: [];

  loop until done:
      analyze = "${text}";
      generate_answer();
}`;
    }

    setAssistantOutput(`Suggesting NeuroLang agent for: "${text}"\n\n` + suggestion);
    setCode(suggestion);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#020617', color: '#e5e7eb', fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      {/* Top navbar */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          borderBottom: '1px solid #111827',
          background: 'rgba(2,6,23,0.9)',
          backdropFilter: 'blur(12px)'
        }}
      >
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: 'linear-gradient(135deg,#6366f1,#a855f7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 14
              }}
            >
              NL
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>NeuroLang Studio</div>
              <div style={{ fontSize: 11, opacity: 0.6 }}>AI IDE for agentic workflows</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 13 }}>
            <button
              style={{
                background: 'transparent',
                border: 'none',
                color: '#9ca3af',
                cursor: 'pointer'
              }}
            >
              Product
            </button>
            <button
              style={{
                background: 'transparent',
                border: 'none',
                color: '#9ca3af',
                cursor: 'pointer'
              }}
            >
              Docs
            </button>
            <button
              style={{
                background: 'transparent',
                border: 'none',
                color: '#9ca3af',
                cursor: 'pointer'
              }}
            >
              Pricing
            </button>
            <button
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                border: '1px solid #374151',
                background: '#020617',
                color: '#e5e7eb',
                fontSize: 13,
                cursor: 'pointer'
              }}
            >
              Sign in
            </button>
            <button
              onClick={scrollToStudio}
              style={{
                padding: '7px 16px',
                borderRadius: 999,
                border: 'none',
                background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                color: 'white',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Open Studio
            </button>
          </div>
        </div>
      </nav>

      {/* Hero section */}
      <section style={{ maxWidth: 1120, margin: '0 auto', padding: '40px 16px 24px 16px' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            gap: 32,
            alignItems: 'center'
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                border: '1px solid rgba(129,140,248,0.4)',
                fontSize: 11,
                color: '#a5b4fc',
                marginBottom: 12
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#22c55e'
                }}
              />
              Live prototype · AI agents IDE
            </div>
            <h1 style={{ fontSize: 32, lineHeight: 1.15, margin: '0 0 12px 0' }}>
              Пиши ИИ‑агентов на NeuroLang <br />и запускай их прямо в браузере.
            </h1>
            <p style={{ fontSize: 14, opacity: 0.75, maxWidth: 520, marginBottom: 18 }}>
              NeuroLang Studio — это гибрид PyCharm и ChatGPT: слева код агента, снизу консоль, справа ассистент, который пишет за тебя NeuroLang.
              Без установки LLM и бэкенда — всё работает как прототип прямо сейчас.
            </p>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button
                onClick={scrollToStudio}
                style={{
                  padding: '9px 18px',
                  borderRadius: 999,
                  border: 'none',
                  background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                  color: 'white',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Открыть NeuroLang Studio
              </button>
              <span style={{ fontSize: 12, opacity: 0.7 }}>MVP · только фронтенд, без реальных моделей и сканеров</span>
            </div>
          </div>
          <div
            style={{
              flex: 1,
              minHeight: 180,
              background: 'radial-gradient(circle at 0 0, rgba(59,130,246,0.2), transparent 55%), radial-gradient(circle at 100% 100%, rgba(168,85,247,0.18), transparent 55%)'
            }}
          />
        </div>
      </section>

      {/* Studio card */}
      <section ref={studioRef} style={{ maxWidth: 1120, margin: '0 auto', padding: '0 16px 32px 16px' }}>
        <div
          style={{
            borderRadius: 16,
            border: '1px solid #111827',
            background: '#020617',
            boxShadow: '0 22px 45px rgba(15,23,42,0.85)',
            overflow: 'hidden'
          }}
        >
          {/* IDE wrapper (как раньше, но вписано в карточку) */}
          <div style={{ height: 540, display: 'flex', flexDirection: 'column', background: '#2b2b2b' }}>
            {/* Menu bar */}
            <div
              style={{
                height: 28,
                background: '#3c3f41',
                color: '#bbbbbb',
                display: 'flex',
                alignItems: 'center',
                padding: '0 10px',
                fontSize: 12,
                gap: 16
              }}
            >
              <span>File</span>
              <span>Edit</span>
              <span>View</span>
              <span>Run</span>
              <span>Tools</span>
              <span>Window</span>
              <span>Help</span>
            </div>

            {/* Toolbar */}
            <div
              style={{
                height: 32,
                background: '#3c3f41',
                borderTop: '1px solid #4b4b4b',
                borderBottom: '1px solid #4b4b4b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  onClick={runNeuroLang}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    border: 'none',
                    background: '#499c54',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                  title="Run"
                >
                  <span
                    style={{
                      marginLeft: 2,
                      borderStyle: 'solid',
                      borderWidth: '5px 0 5px 7px',
                      borderColor: 'transparent transparent transparent #ffffff'
                    }}
                  />
                </button>
                <span style={{ color: '#bbbbbb', fontSize: 12 }}>Run '{activeAgent === 'trader' ? 'Trader' : 'Pentest'}'</span>
              </div>
              <div style={{ display: 'flex', gap: 8, fontSize: 12 }}>
                <button
                  onClick={() => loadTemplate('trader')}
                  style={{
                    padding: '3px 10px',
                    borderRadius: 3,
                    border: '1px solid #555555',
                    background: activeAgent === 'trader' ? '#4e5254' : '#3c3f41',
                    color: '#dddddd',
                    cursor: 'pointer'
                  }}
                >
                  Trader
                </button>
                <button
                  onClick={() => loadTemplate('pentest')}
                  style={{
                    padding: '3px 10px',
                    borderRadius: 3,
                    border: '1px solid #555555',
                    background: activeAgent === 'pentest' ? '#4e5254' : '#3c3f41',
                    color: '#dddddd',
                    cursor: 'pointer'
                  }}
                >
                  Pentest
                </button>
              </div>
            </div>

            {/* Main area */}
            <div style={{ flex: 1, display: 'flex' }}>
              {/* Project tree */}
              <div
                style={{
                  width: 200,
                  background: '#313335',
                  borderRight: '1px solid #4b4b4b',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <div
                  style={{
                    height: 26,
                    borderBottom: '1px solid #4b4b4b',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 8px',
                    color: '#bbbbbb',
                    fontSize: 11
                  }}
                >
                  Project
                </div>
                <div style={{ padding: '8px', fontSize: 12, color: '#bbbbbb' }}>
                  <div style={{ marginBottom: 4, fontWeight: 500 }}>NeuroLang Studio</div>
                  <div style={{ marginLeft: 10 }}>
                    <div>src</div>
                    <div style={{ marginLeft: 10, marginTop: 2, color: '#e0e0e0' }}>neuro_agent.nl</div>
                  </div>
                </div>
              </div>

              {/* Editor + console */}
              <div style={{ flex: 1.6, display: 'flex', flexDirection: 'column' }}>
                {/* File tab */}
                <div
                  style={{
                    height: 26,
                    background: '#3c3f41',
                    borderBottom: '1px solid #4b4b4b',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <div
                    style={{
                      padding: '0 10px',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      background: '#2b2b2b',
                      borderRight: '1px solid #4b4b4b',
                      color: '#ffffff',
                      fontSize: 12
                    }}
                  >
                    neuro_agent.nl
                  </div>
                </div>

                {/* Editor + console split */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ flex: 1, borderBottom: '1px solid #4b4b4b' }}>
                    <Editor
                      height="100%"
                      language="python"
                      value={code}
                      onChange={setCode}
                      theme="vs-dark"
                      options={{
                        minimap: { enabled: false },
                        fontSize: 13,
                        lineHeight: 18
                      }}
                    />
                  </div>
                  <div style={{ height: 170, background: '#2b2b2b' }}>
                    <div
                      style={{
                        height: 24,
                        background: '#3c3f41',
                        borderTop: '1px solid #4b4b4b',
                        borderBottom: '1px solid #4b4b4b',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0 8px',
                        fontSize: 11,
                        color: '#bbbbbb'
                      }}
                    >
                      Run · Output
                    </div>
                    <div
                      style={{
                        height: 'calc(100% - 24px)',
                        padding: '6px 8px',
                        fontFamily: 'monospace',
                        fontSize: 12,
                        color: '#e0e0e0',
                        overflow: 'auto',
                        background: '#2b2b2b'
                      }}
                    >
                      {output || 'Press Run to execute current agent.'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Assistant panel */}
              <div
                style={{
                  width: 280,
                  background: '#313335',
                  borderLeft: '1px solid #4b4b4b',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <div
                  style={{
                    height: 26,
                    borderBottom: '1px solid #4b4b4b',
                    background: '#3c3f41',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 8px',
                    color: '#bbbbbb',
                    fontSize: 11
                  }}
                >
                  Assistant · NeuroLang helper
                </div>
                <div style={{ flex: 1, padding: '8px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div
                    style={{
                      flex: 1,
                      background: '#2b2b2b',
                      border: '1px solid #4b4b4b',
                      borderRadius: 3,
                      padding: 6,
                      fontSize: 12,
                      color: '#dddddd',
                      whiteSpace: 'pre-wrap',
                      overflow: 'auto'
                    }}
                  >
                    {assistantOutput || 'Напиши, какого агента хочешь: "сделай пентест по IP", "сделай бота для крипто трейдинга" и т.п.'}
                  </div>
                  <textarea
                    value={assistantInput}
                    onChange={(e) => setAssistantInput(e.target.value)}
                    placeholder='Например: "сделай агента для пентеста сайта"'
                    style={{
                      resize: 'none',
                      height: 60,
                      background: '#2b2b2b',
                      border: '1px solid #4b4b4b',
                      borderRadius: 3,
                      padding: 6,
                      fontSize: 12,
                      color: '#dddddd',
                      fontFamily: 'sans-serif'
                    }}
                  />
                  <button
                    onClick={askAssistant}
                    style={{
                      alignSelf: 'flex-end',
                      padding: '5px 10px',
                      borderRadius: 3,
                      border: '1px solid #555555',
                      background: '#4e5254',
                      color: '#ffffff',
                      fontSize: 12,
                      cursor: 'pointer'
                    }}
                  >
                    Сгенерировать агента
                  </button>
                </div>
              </div>
            </div>

            {/* Status bar */}
            <div
              style={{
                height: 22,
                background: '#3c3f41',
                borderTop: '1px solid #4b4b4b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 8px',
                fontSize: 11,
                color: '#bbbbbb'
              }}
            >
              <span>
                {status === 'idle' && 'Ready'}
                {status === 'running' && 'Running agent...'}
                {status === 'done' && 'Done'}
              </span>
              <span>NeuroLang · UTF-8 · LF</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid #111827', padding: '12px 16px', fontSize: 12, color: '#6b7280' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>© {new Date().getFullYear()} NeuroLang Studio · MVP prototype</span>
          <div style={{ display: 'flex', gap: 12 }}>
            <span>GitHub</span>
            <span>Privacy</span>
            <span>Terms</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
