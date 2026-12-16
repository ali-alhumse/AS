# تثبيت Agent-Reach وإعادة إعداده

هذه الإرشادات مبنية على [دليل التثبيت الرسمي](https://raw.githubusercontent.com/Panniantong/Agent-Reach/main/docs/install.md). شغّل الأوامر في بيئة الطرفية التي ستستخدم الأداة فعلياً؛ تثبيت `uv` أو Agent-Reach في بيئة Sandbox لا يثبتهما على هاتف Android ولا يضمن وجودهما في Sandbox أو جهاز آخر.

تحقق أولاً من `agent-reach version`. إذا لم يكن الأمر موجوداً، تحقق من `uv --version` ثم ثبّت الإصدار المنشور من مستودع GitHub الرسمي، وليس حزمة PyPI:

```bash
uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip
agent-reach setup
```

يعرض `setup` تقرير JSON يتضمن `result.installation_report.markdown`. اعرض قيمة التقرير للمستخدم كما هي دون ترجمة أو إعادة ترتيب أو إضافة. إذا لم يظهر الأمر بعد التثبيت، اتبع تلميح `uv tool update-shell` في الدليل الرسمي وافتح جلسة طرفية جديدة.

للتحديث، لا تشغّل التحديث تلقائياً لمجرد وجود إصدار جديد؛ أخبر المستخدم أولاً وانتظر موافقته، ثم استخدم `agent-reach update` عند طلبه. اقرأ `result.user_actions` كما هي، واعرض تقرير التثبيت كما هو إن وُجد.

الإعداد الافتراضي يجهز قنوات GitHub وYouTube وBilibili وV2EX والويب، لكنه لا يعني أن كل إجراء على كل منصة قد اختُبر. افحص القناة المطلوبة فقط باستخدام `agent-reach check <channel> --text`، ولا تضف قناة اختيارية أو تطلب اعتماداً إلا عند حاجة المستخدم الصريحة إليها.

وجود هذا الملف والسكيل في Git يوفّر تعليمات قابلة للنقل، لكنه لا يحزم برنامج Agent-Reach أو اعتمادات القنوات داخل الموقع. لا تضف الأمر أو اعتماداته إلى ملفات HTML/CSS/JavaScript أو إلى مسار نشر الموقع الثابت.
