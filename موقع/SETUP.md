# تعليمات رفع المشروع على GitHub

## الخطوة 1: إنشاء حساب GitHub
1. اذهب إلى https://github.com
2. اضغط على "Sign up"
3. أكمل عملية التسجيل

## الخطوة 2: إنشاء repository جديد
1. بعد تسجيل الدخول، اضغط على (+) في الأعلى اليمين
2. اختر "New repository"
3. اسم المستودع: `writoverd-dashboard`
4. الوصف: `Advanced Dashboard for Managing Team Members and YouTube Channels`
5. اختر "Public" (عام)
6. ضع علامة على "Add a README file"
7. اضغط "Create repository"

## الخطوة 3: إضافة الملفات

### الطريقة الأولى (عبر الويب - الأسهل):
1. اضغط على "Add file" > "Upload files"
2. اسحب الملفات أو اخترها:
   - index.html
   - script.js
   - styles.css
   - .gitignore
   - package.json
3. أضف رسالة commit: "Initial commit: Add Writoverd Dashboard"
4. اضغط "Commit changes"

### الطريقة الثانية (عبر Git - للمتقدمين):
```bash
# من مجلد المشروع
git init
git add .
git commit -m "Initial commit: Add Writoverd Dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/writoverd-dashboard.git
git push -u origin main
```

## الخطوة 4: تفعيل GitHub Pages (اختياري)
1. اذهب إلى Settings في المستودع
2. اختر "Pages" من القائمة اليسرى
3. تحت "Source"، اختر "main" branch
4. الموقع سيكون متاحاً على: https://your-username.github.io/writoverd-dashboard

## الملفات الأساسية

```
writoverd-dashboard/
├── index.html          # الصفحة الرئيسية
├── script.js           # جميع وظائف JavaScript
├── styles.css          # تصاميم CSS
├── package.json        # معلومات المشروع
├── .gitignore          # ملف Git Ignore
├── README.md           # توثيق المشروع
└── SETUP.md           # هذا الملف
```

## ملاحظات مهمة

⚠️ **قبل الرفع على GitHub:**
1. تأكد من أن جميع الملفات موجودة
2. تحقق من عدم وجود أخطاء في Console (F12)
3. اختبر جميع الميزات محلياً

## المساهمة

إذا كنت تريد إضافة ميزات جديدة:
1. Fork المستودع
2. أنشئ branch جديد
3. اجعل التعديلات
4. أرسل Pull Request

## الترخيص

MIT License - انظر LICENSE.md للمزيد

---

تم إعداد هذا المشروع بنجاح! 🎉
