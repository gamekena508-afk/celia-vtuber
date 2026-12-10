(function(){
 const copy={
 "pt-BR": [
  "Live2D, Pet e React — 10/12/2026",
  "Interface Live2D e Pet: saturação 129,2%, contraste 106%, gama 1,25. Shorts preservados.",
  "Ctrl+M no mecanismo nativo do Pet; Ctrl+Espaço e Ctrl+Alt preservados. Sem segunda captura de microfone.",
  "Lip sync de observadores por envelope visual e eventos, sem segundo áudio; relógio aproximado.",
  "Skin → Plataforma React → resolução: Full HD 1920×1080 padrão, cinco outras opções persistentes. Janela própria para OBS; dimensão confirmada.",
  "15 testes Python e cinco execuções JavaScript passaram; três falhas na rodada ampliada. Ctrl+M físico e aparência real pendentes.",
  "Diagnóstico: vídeos editados usam formantes e sete parâmetros da boca, além de gestos planejados por cena. Adaptação ao tempo real ainda não implementada."
 ],
 "en": [
  "Live2D, Pet and React — Dec 10, 2026",
  "Shared Live2D/Pet color: 129.2% saturation, 106% contrast, gamma 1.25. Shorts unchanged.",
  "Ctrl+M moved to the native Pet mechanism; Ctrl+Space and Ctrl+Alt preserved. No second microphone capture.",
  "Observer lip sync uses visual envelopes and events without duplicate audio; approximate clock.",
  "Skin → React platform → resolution: default Full HD 1920×1080, five other persistent presets, dedicated OBS-capturable window; dimensions confirmed.",
  "15 targeted Python tests and five JavaScript runs passed; three failures in broader suite. Physical Ctrl+M and live appearance not verified.",
  "Diagnosis: edited videos use formants, seven mouth parameters and scene-directed hand gestures. Real-time adaptation not implemented."
 ],
 "es": [
  "Live2D, Pet y React — 10/12/2026",
  "Color compartido: saturación 129,2%, contraste 106%, gamma 1,25. Shorts intactos.",
  "Ctrl+M pasa al mecanismo nativo del Pet; Ctrl+Espacio y Ctrl+Alt preservados. Sin segunda captura de micrófono.",
  "Sincronización labial de observadores por envolvente y eventos, sin audio duplicado; reloj aproximado.",
  "Skin → plataforma React → resolución: Full HD 1920×1080 por defecto y cinco opciones persistentes; ventana para OBS confirmada.",
  "15 pruebas Python y cinco ejecuciones JavaScript aprobadas; tres fallos en suite ampliada. Ctrl+M físico y aspecto real sin confirmar.",
  "Diagnóstico: los vídeos editados usan formantes, siete parámetros de boca y gestos por escena. Adaptación en tiempo real pendiente."
 ],
 "ja": [
  "Live2D・Pet・React — 2026年12月10日",
  "Live2DとPetの色設定を共通化。彩度129.2%、コントラスト106%、ガンマ1.25。既存Shortsは変更なし。",
  "Ctrl+MをPetのネイティブ機構へ移行。Ctrl+SpaceとCtrl+Altは維持。マイクの二重取得なし。",
  "観察側のリップシンクは音量包絡線と再生イベントを使用。音声重複なし、時計は近似。",
  "Skin → Reactの解像度：既定1920×1080、他5種類を保存可能。OBS用独立ウィンドウの寸法を確認。",
  "Python 15件とJavaScript 5回が合格。拡張テストで3件失敗。実際の外観とCtrl+Mは未確認。",
  "診断：編集動画はフォルマントと7つの口パラメータ、シーン別の手の動作を使用。リアルタイムへの移植は未実装。"
 ],
 "zh-CN": [
  "Live2D、Pet 与 React — 2026年12月10日",
  "统一 Live2D 与 Pet 色彩：饱和度129.2%、对比度106%、伽马1.25。现有 Shorts 不变。",
  "Ctrl+M 移至 Pet 原生机制；保留 Ctrl+Space 和 Ctrl+Alt。不重复采集麦克风。",
  "观察端根据音量包络与播放事件同步嘴型，不重复播放音频；时钟为近似值。",
  "Skin → React 分辨率：默认1920×1080，另五种可保存预设；已验证独立 OBS 捕获窗口尺寸。",
  "15项 Python 测试和5次 JavaScript 测试通过；扩展测试3项失败。真实外观和物理 Ctrl+M 待确认。",
  "诊断：剪辑视频使用共振峰、7个嘴部参数及按场景安排的手势。实时适配尚未实现。"
 ]
};
 for(const [locale,t] of Object.entries(copy)){
  const page=window.CELIA_DOCS[locale]?.pages.find(p=>p.id==="pet");
  if(page) page.sections.push({title:t[0],text:t[1],items:t.slice(2),links:[{label:"Technical reference (PT-BR)",url:"./PET-LIVE2D-REACT-REFERENCE.md"}]});
 }
})();
