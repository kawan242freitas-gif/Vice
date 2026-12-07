import { useEffect, useRef, useState } from 'react'

const eventSounds = [
  ['message', 'Mensagem nova'], ['mention', 'Menção e DM'], ['join', 'Alguém entrou na call'],
  ['leave', 'Alguém saiu da call'], ['mute', 'Silenciar / ativar microfone'],
  ['deafen', 'Ensurdecer / ouvir de novo'], ['pushToTalk', 'Apertar para falar'],
  ['screen', 'Transmissão começou / parou'], ['connection', 'Conexão caiu / voltou'],
  ['ring', 'Chamada recebida e chamando'], ['badge', 'Insígnia nova'],
]
const extraVoiceSounds = ['Câmera ligada', 'Câmera desligada', 'Voz desconectada', 'APF ativado', 'APF desativado', 'Usuário entrou', 'Usuário saiu', 'Usuário movido', 'Toque de chamada realizada', 'Transmissão iniciada', 'Transmissão interrompida', 'Espectador entrou', 'Espectador saiu', 'Começo da atividade', 'Término da atividade', 'Usuário da atividade entrou', 'Usuário da atividade saiu', 'Convidado(a) para falar']

function SwitchRow({ title, description, checked, onChange, onPreview }) {
  return <div className="pset-extra-row"><span>{onPreview && <button type="button" className="pset-sound-preview" onClick={onPreview} aria-label={`Ouvir ${title}`}>▶</button>}<strong>{title}</strong>{description && <small>{description}</small>}</span><label className="pset-switch"><input type="checkbox" checked={!!checked} onChange={(event) => onChange(event.target.checked)} /><i /></label></div>
}

function VoiceSubpage({ page, settings, change, onNotice }) {
  const [streamAdvanced, setStreamAdvanced] = useState(true)
  const [soundPickerOpen, setSoundPickerOpen] = useState(false)
  const [soundQuery, setSoundQuery] = useState('')
  const [diagnosticOpen, setDiagnosticOpen] = useState(true)
  const inputSounds = ['entrou na call', 'Pessotti', 'Petista?', 'É petista', 'pegando fogo', 'Tensão', 'call2', 'jack', 'egpício', 'uiui vini', 'tadala', 'Isso e racismo', 'Tuntun', 'joka', 'Zap', 'PRT', 'AAAAAAAAAAAA', 'AM', 'CRT', 'framengo', 'GALINHA', 'cafe']
  if (page === 'stream') return <><h2>Transmissão</h2><div className="pset-narrow">
    <SwitchRow title="Mostrar prévias da transmissão" description="Permite que outras pessoas vejam uma prévia antes de entrarem." checked={settings.streamPreview} onChange={(value) => change('streamPreview', value)} />
    <button type="button" className="pset-advanced-toggle" onClick={() => setStreamAdvanced((value) => !value)}><span><strong>{streamAdvanced ? 'Ocultar' : 'Mostrar'} Configurações avançadas da transmissão</strong><small>Atenuação da transmissão, Intensidade da atenuação da transmissão e muito mais</small></span><b>{streamAdvanced ? '⌃' : '⌄'}</b></button>
    {streamAdvanced && <><SwitchRow title="Atenuação da transmissão" description="Reduz o volume da transmissão automaticamente quando as pessoas estiverem falando." checked={settings.streamAttenuation} onChange={(value) => change('streamAttenuation', value)} /><label className="pset-label" htmlFor="streamAttenuationStrength">Intensidade da atenuação da transmissão</label><input id="streamAttenuationStrength" type="range" min="0" max="100" value={settings.streamAttenuationStrength ?? 50} onChange={(event) => change('streamAttenuationStrength', Number(event.target.value))} /><SwitchRow title="Use nossa tecnologia avançada para capturar sua tela" description="Melhora a captura de quadros dentro do aplicativo." checked={settings.advancedCapture} onChange={(value) => change('advancedCapture', value)} /></>}
  </div><hr className="pset-divider" /><h2>Sons</h2><div className="pset-narrow"><SwitchRow title="Desativar áudio" checked={settings.soundDeactivateAudio} onChange={(value) => change('soundDeactivateAudio', value)} onPreview={() => onNotice?.('Prévia: áudio desativado.')} /><SwitchRow title="Reativar áudio" checked={settings.soundReactivateAudio} onChange={(value) => change('soundReactivateAudio', value)} onPreview={() => onNotice?.('Prévia: áudio reativado.')} /></div></>
  if (page === 'sounds') return <><h2>Sons</h2><div className="pset-narrow"><SwitchRow title="Desativar áudio" description="Prévia do som" checked={settings.soundDeactivateAudio} onChange={(value) => change('soundDeactivateAudio', value)} onPreview={() => onNotice?.('Prévia: áudio desativado.')} /><SwitchRow title="Reativar áudio" description="Prévia do som" checked={settings.soundReactivateAudio} onChange={(value) => change('soundReactivateAudio', value)} onPreview={() => onNotice?.('Prévia: áudio reativado.')} /><SwitchRow title="Silenciar" description="Prévia do som" checked={settings.soundMute} onChange={(value) => change('soundMute', value)} onPreview={() => onNotice?.('Prévia: silenciar.')} /><SwitchRow title="Dessilenciar" description="Prévia do som" checked={settings.soundUnmute} onChange={(value) => change('soundUnmute', value)} onPreview={() => onNotice?.('Prévia: dessilenciar.')} /><button type="button" className="pset-advanced-toggle" onClick={() => change('soundExpanded', !settings.soundExpanded)}><span><strong>{settings.soundExpanded ? 'Ocultar 18 sons' : 'Mostrar 18 mais sons'}</strong><small>Câmera ligada, Câmera desligada, Voz desconectada e mais</small></span><b>{settings.soundExpanded ? '⌃' : '⌄'}</b></button>{settings.soundExpanded && <div className="pset-extra-sounds">{extraVoiceSounds.map((title) => <SwitchRow key={title} title={title} description="Prévia do som" checked={settings.soundEvents?.[title] !== false} onChange={(value) => change('soundEvents', { ...settings.soundEvents, [title]: value })} onPreview={() => onNotice?.(`Prévia: ${title}.`)} />)}</div>}<h3>Configurações relacionadas</h3><button type="button" className="pset-related" onClick={() => onNotice?.('Abra Notificações para configurar os sons de mensagens.')}><span className="pset-related-icon">♟</span><span><strong>Notificações</strong><small>Ativar/desativar sons para novas mensagens e chamadas recebidas.</small></span><b>›</b></button></div><hr className="pset-divider" /><h2>Painel de efeitos sonoros</h2><p className="pset-lead">Escolha efeitos para usar durante uma chamada ou transmissão.</p></>
  if (page === 'effects') return <><h2>Painel de efeitos sonoros</h2><div className="pset-narrow"><label className="pset-label" htmlFor="soundboardVolume">Volume dos efeitos sonoros recebido</label><p className="pset-help">Controle o volume dos sons para você individualmente. <a href="#sound-volume" onClick={(event) => event.preventDefault()}>Saiba mais sobre o volume dos efeitos sonoros</a></p><input id="soundboardVolume" type="range" min="0" max="100" value={settings.soundboardVolume ?? 100} onChange={(event) => change('soundboardVolume', Number(event.target.value))} /><h3>Sons de entrada</h3><p className="pset-help">Escolha um som dos efeitos sonoros para ser reproduzido automaticamente sempre que você entrar em um canal de voz. Clique com o botão direito em um canal de voz para entrar sem reproduzir o som de entrada.</p><label className="pset-label" htmlFor="soundServer">Escolha um servidor</label><select id="soundServer" className="pset-wide-select" value={settings.soundServer || 'Todos os servidores'} onChange={(event) => change('soundServer', event.target.value)}><option>Todos os servidores</option><option>Projeto 2027</option><option>IPixel</option><option>Dx COMMUNITY #5k</option><option>Brava</option></select><label className="pset-label">Escolha um som ⓘ</label><div className="pset-sound-choice"><button type="button" className="pset-wide-select pset-sound-choice-button" onClick={() => setSoundPickerOpen((value) => !value)}><span>{settings.inputSound || 'Nenhum'} 〽</span><b>✎</b></button>{soundPickerOpen && <div className="pset-sound-picker"><input autoFocus value={soundQuery} onChange={(event) => setSoundQuery(event.target.value)} placeholder="Encontre o som perfeito" aria-label="Encontrar som" /><div className="pset-sound-picker-section">★ Favoritos⌄</div><div className="pset-sound-picker-grid">{inputSounds.filter((sound) => sound.toLowerCase().includes(soundQuery.toLowerCase())).map((sound) => <button type="button" key={sound} onClick={() => { change('inputSound', sound); setSoundPickerOpen(false); setSoundQuery('') }}>{sound}</button>)}</div><div className="pset-sound-picker-section">◷ Utilizados com frequência⌄</div></div>}</div><SwitchRow title="Permitir efeitos sonoros personalizados" description="Reproduza efeitos adicionados por você e por servidores autorizados." checked={settings.customSoundEffects ?? true} onChange={(value) => change('customSoundEffects', value)} /></div><hr className="pset-divider" /><h2>Avançado</h2><div className="pset-narrow"><button type="button" className="pset-advanced-toggle" onClick={() => setDiagnosticOpen((value) => !value)}><span><strong>{diagnosticOpen ? 'Ocultar' : 'Mostrar'} Configurações de diagnóstico</strong></span><b>{diagnosticOpen ? '⌃' : '⌄'}</b></button>{diagnosticOpen && <><SwitchRow title="Sobreposição de informações da transmissão" description="Mostrar informações de transmissão em ícones de vídeo ao passar o cursor." checked={settings.diagnosticOverlay} onChange={(value) => change('diagnosticOverlay', value)} /><SwitchRow title="Diagnóstico de gravação de áudio" description="Os últimos cinco minutos de voz são salvos na pasta do módulo de voz." checked={settings.audioRecordingDiagnostics} onChange={(value) => change('audioRecordingDiagnostics', value)} /><SwitchRow title="Registro de depuração" description="Salva os registros de depuração na pasta do módulo de voz." checked={settings.debugLogging} onChange={(value) => change('debugLogging', value)} /><div className="pset-diagnostic-actions"><button type="button" onClick={() => onNotice?.('Registros de depuração enviados.')}>Enviar registros</button><button type="button" onClick={() => onNotice?.('A pasta de registros seria aberta aqui.')}>Mostrar pasta</button></div><div className="pset-reset-row"><span><strong>Redefinir todas as configurações de Voz e vídeo</strong><small>Voltar ao conjunto padrão das configurações de Voz e vídeo.</small></span><button type="button" onClick={() => onNotice?.('As configurações de Voz e vídeo foram redefinidas.')}>Redefinir</button></div></>}</div></>
  if (page === 'advanced') return <><h2>Avançado</h2><div className="pset-narrow"><SwitchRow title="Controle automático do microfone" description="Ajusta automaticamente o volume do microfone para mantê-lo claro e consistente." checked={settings.autoGain} onChange={(value) => change('autoGain', value)} /><SwitchRow title="Detecção de voz avançada" description="Ajuda quando sua voz não está sendo detectada pela sensibilidade automática." checked={settings.inputSensitivityAuto} onChange={(value) => change('inputSensitivityAuto', value)} /><SwitchRow title="Contornar sistema de processamento de entrada de áudio" description="Evita conflitos com o processamento de áudio do sistema." checked={settings.voiceAdvancedSettings} onChange={(value) => change('voiceAdvancedSettings', value)} /><SwitchRow title="Sugestão de dispositivo de áudio" checked={settings.voiceAdvancedSettings} onChange={(value) => change('voiceAdvancedSettings', value)} /><SwitchRow title="Aviso de Áudio Não Detectado" checked={settings.voiceAdvancedSettings} onChange={(value) => change('voiceAdvancedSettings', value)} /><SwitchRow title="Aviso de Troca de Canal de Voz" checked={settings.voiceAdvancedSettings} onChange={(value) => change('voiceAdvancedSettings', value)} /><label className="pset-label" htmlFor="attenuationStrength">Força de Atenuação</label><input id="attenuationStrength" type="range" min="0" max="100" value={settings.attenuationStrength ?? 0} onChange={(event) => change('attenuationStrength', Number(event.target.value))} /><SwitchRow title="Quando eu falo" checked={settings.attenuateWhenSpeaking} onChange={(value) => change('attenuateWhenSpeaking', value)} /><SwitchRow title="Quando outros falam" checked={settings.attenuateWhenOthers} onChange={(value) => change('attenuateWhenOthers', value)} /><SwitchRow title="Qualidade de serviço" description="Informa ao roteador que os pacotes do aplicativo são de alta prioridade." checked={settings.qualityOfService} onChange={(value) => change('qualityOfService', value)} /></div></>
  return null
}

export function NotificationDetails({ settings, change, playSound }) {
  return <div className="pset-narrow pset-extra-notifications">
    <SwitchRow title="Avisos dentro do app" description="Um cartão no canto da tela quando chega mensagem em outra conversa." checked={settings.inAppAlerts} onChange={(value) => change('inAppAlerts', value)} />
    <label className="pset-label">SONS</label><p className="pset-help">Desligue os sons que você não quer ouvir. O ▶ toca o som.</p>
    {eventSounds.map(([id, label]) => <SwitchRow key={id} title={label} checked={settings.eventSounds?.[id] !== false} onChange={(value) => change('eventSounds', { ...settings.eventSounds, [id]: value })} onPreview={() => playSound(settings.sound, settings.soundVolume)} />)}
  </div>
}

export function VoiceSettings({ settings, change, onNotice, page = 'voice' }) {
  const [devices, setDevices] = useState([])
  const [testing, setTesting] = useState(false)
  const [level, setLevel] = useState(0)
  const [cameraTesting, setCameraTesting] = useState(false)
  const [cameraStream, setCameraStream] = useState(null)
  const testRef = useRef({})
  const cameraRef = useRef(null)
  const cameraVideoRef = useRef(null)
  useEffect(() => {
    let active = true
    navigator.mediaDevices?.enumerateDevices?.().then((list) => { if (active) setDevices(list) }).catch(() => {})
    return () => { active = false }
  }, [])
  useEffect(() => () => stopTest(), [])
  useEffect(() => {
    if (!cameraVideoRef.current) return
    cameraVideoRef.current.srcObject = cameraStream
    if (cameraStream) void cameraVideoRef.current.play().catch(() => {})
  }, [cameraStream])
  useEffect(() => () => stopCameraTest(), [])
  function stopTest() {
    const current = testRef.current
    if (current.frame) cancelAnimationFrame(current.frame)
    current.stream?.getTracks().forEach((track) => track.stop())
    current.source?.disconnect()
    if (current.context) void current.context.close().catch(() => {})
    testRef.current = {}
    setTesting(false)
    setLevel(0)
  }
  async function toggleTest() {
    if (testing) return stopTest()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: settings.microphoneId ? { ideal: settings.microphoneId } : undefined, echoCancellation: settings.echoCancellation, noiseSuppression: false, autoGainControl: settings.autoGain }, video: false })
      const context = new AudioContext()
      const source = context.createMediaStreamSource(stream)
      const analyser = context.createAnalyser()
      analyser.fftSize = 512
      source.connect(analyser)
      const samples = new Uint8Array(analyser.fftSize)
      testRef.current = { stream, context, source, analyser }
      setTesting(true)
      const read = () => {
        analyser.getByteTimeDomainData(samples)
        let sum = 0
        for (const sample of samples) sum += ((sample - 128) / 128) ** 2
        setLevel(Math.min(100, Math.round(Math.sqrt(sum / samples.length) * 400)))
        testRef.current.frame = requestAnimationFrame(read)
      }
      read()
      const list = await navigator.mediaDevices.enumerateDevices()
      setDevices(list)
    } catch (error) { onNotice(error.name === 'NotAllowedError' ? 'Permita o acesso ao microfone para testá-lo.' : error.message) }
  }
  function stopCameraTest() {
    cameraRef.current?.getTracks().forEach((track) => track.stop())
    cameraRef.current = null
    setCameraStream(null)
    setCameraTesting(false)
  }
  async function toggleCameraTest() {
    if (cameraTesting) return stopCameraTest()
    if (!navigator.mediaDevices?.getUserMedia) return onNotice('A câmera não está disponível neste navegador.')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: settings.cameraId ? { deviceId: { exact: settings.cameraId } } : true, audio: false })
      cameraRef.current = stream
      setCameraStream(stream)
      setCameraTesting(true)
    } catch (error) {
      onNotice(error.name === 'NotAllowedError' ? 'Permita o acesso à câmera para testá-la.' : error.message)
    }
  }
  const inputs = devices.filter((device) => device.kind === 'audioinput')
  const outputs = devices.filter((device) => device.kind === 'audiooutput')
  const cameras = devices.filter((device) => device.kind === 'videoinput')
  if (page !== 'voice') return <VoiceSubpage page={page} settings={settings} change={change} onNotice={onNotice} />
  return <><h2>Voz</h2><div className="pset-narrow">
    <div className="pset-device-grid"><label>Microfone<select value={settings.microphoneId || ''} onChange={(event) => change('microphoneId', event.target.value)}><option value="">Padrão do sistema</option>{inputs.map((device, index) => <option key={device.deviceId} value={device.deviceId}>{device.label || `Microfone ${index + 1}`}</option>)}</select></label><label>Saída de áudio<select value={settings.speakerId || ''} onChange={(event) => change('speakerId', event.target.value)}><option value="">Padrão do sistema</option>{outputs.map((device, index) => <option key={device.deviceId} value={device.deviceId}>{device.label || `Saída ${index + 1}`}</option>)}</select></label><label>Câmera<select value={settings.cameraId || ''} onChange={(event) => change('cameraId', event.target.value)}><option value="">Padrão do sistema</option>{cameras.map((device, index) => <option key={device.deviceId} value={device.deviceId}>{device.label || `Câmera ${index + 1}`}</option>)}</select></label></div>
    <div className="pset-mic-card"><div className="pset-mic-head"><span><strong>Volume do microfone</strong><small>O volume da sua voz durante a chamada.</small></span><b>{settings.microphoneGain ?? 100}%</b></div><input type="range" min="0" max="200" value={settings.microphoneGain ?? 100} onChange={(event) => change('microphoneGain', Number(event.target.value))} /><div className="pset-mic-test"><button type="button" className="pset-primary" onClick={toggleTest}>{testing ? 'Parar teste' : 'Testar microfone'}</button><span className="pset-meter"><i style={{ width: `${level}%` }} /></span></div><small>Trocar o dispositivo ou o processamento vale na próxima conexão.</small></div>
    <label className="pset-label">MODO DE ENTRADA</label><div className="pset-segment"><button type="button" className={!settings.pushToTalk ? 'active' : ''} aria-pressed={!settings.pushToTalk} onClick={() => change('pushToTalk', false)}>Detecção de voz</button><button type="button" className={settings.pushToTalk ? 'active' : ''} aria-pressed={!!settings.pushToTalk} onClick={() => change('pushToTalk', true)}>Apertar para falar</button></div><p className="pset-help">Mantenha Espaço pressionado durante a chamada para falar.</p>
    <label className="pset-label">PERFIL DE ENTRADA</label><div className="pset-privacy-block">{[['isolation', 'Isolamento de Voz', 'Só a sua linda voz: deixe o Vision X equalizar o ruído'], ['studio', 'Estúdio', 'Áudio puro: microfone aberto e sem processamento'], ['customized', 'Personalizado', 'Modo avançado: me dê todos os botões e mostradores!']].map(([id, title, description]) => <label className="pset-radio" key={id}><input type="radio" name="voiceInputProfile" checked={settings.voiceInputProfile === id} onChange={() => change('voiceInputProfile', id)} /><i /><span><strong>{title}</strong><small>{description}</small></span></label>)}</div><SwitchRow title="Ajustar automaticamente a sensibilidade de entrada" description="Fale para testar seu microfone e ajustar o limite automaticamente." checked={settings.inputSensitivityAuto} onChange={(value) => change('inputSensitivityAuto', value)} /><label className="pset-select-row"><strong>Supressão de ruído</strong><select value={settings.noiseSuppressionMode || 'krisp'} onChange={(event) => change('noiseSuppressionMode', event.target.value)}><option value="krisp">Krisp</option><option value="none">Nenhuma</option></select></label>
    <label className="pset-label">PROCESSAMENTO DE VOZ</label><SwitchRow title="Tratamento de voz" description="Ajusta automaticamente o volume da voz." checked={settings.autoGain} onChange={(value) => change('autoGain', value)} /><SwitchRow title="Cancelamento de eco" description="Reduz o retorno do áudio dos alto-falantes no microfone." checked={settings.echoCancellation} onChange={(value) => change('echoCancellation', value)} /><SwitchRow title="RNNoise" description="Reduz sons de fundo captados pelo microfone usando processamento local." checked={settings.noiseSuppression} onChange={(value) => change('noiseSuppression', value)} />
    <label className="pset-label">CÂMERA</label><div className="pset-camera-card"><button type="button" className="pset-primary" disabled={!cameras.length && !cameraTesting} onClick={() => void toggleCameraTest()}>{cameraTesting ? 'Parar teste' : 'Testar câmera'}</button>{cameraTesting && <video ref={cameraVideoRef} autoPlay muted playsInline aria-label="Prévia da câmera" />}{!cameras.length && <small>Nenhuma câmera foi detectada.</small>}</div>
    <label className="pset-label">TRANSMISSÃO DE TELA</label><p className="pset-help">A qualidade e o áudio compartilhado dependem do navegador e da janela escolhida.</p><label className="pset-label">Resolução</label><div className="pset-segment">{[['720', '720p'], ['1080', '1080p']].map(([id, label]) => <button type="button" key={id} className={String(settings.screenResolution) === id ? 'active' : ''} onClick={() => change('screenResolution', id)}>{label}</button>)}</div><label className="pset-label">Quadros por segundo</label><div className="pset-segment">{[15, 30, 60].map((fps) => <button type="button" key={fps} className={settings.screenFps === fps ? 'active' : ''} onClick={() => change('screenFps', fps)}>{fps} FPS</button>)}</div><label className="pset-label">Otimizar para</label><div className="pset-segment">{[['motion', 'Movimento (jogos, vídeo)'], ['detail', 'Nitidez (texto, código)']].map(([id, label]) => <button type="button" key={id} className={settings.screenOptimize === id ? 'active' : ''} onClick={() => change('screenOptimize', id)}>{label}</button>)}</div><label className="pset-audio-share"><input type="checkbox" checked={!!settings.shareScreenAudio} onChange={(event) => change('shareScreenAudio', event.target.checked)} /> Transmitir o áudio da tela ou aba</label></div></>
}

export function ShortcutsSettings() {
  const shortcuts = [['Silenciar / ligar microfone', 'Ctrl + Shift + M'], ['Ensurdecer', 'Ctrl + Shift + D'], ['Abrir configurações', 'Ctrl + ,'], ['Enviar mensagem', 'Enter'], ['Nova linha', 'Shift + Enter'], ['Fechar janelas e cancelar edição', 'Esc']]
  return <><h2>Atalhos</h2><div className="pset-shortcuts">{shortcuts.map(([title, keys]) => <div key={title}><span>{title}</span><kbd>{keys}</kbd></div>)}</div></>
}
