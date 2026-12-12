# مُقتنى — مخدم ربط مخازن

هذا العامل وسيط آمن بين واجهة GitHub Pages وواجهة M5AZN. لا تضع بيانات الدخول داخل ملفات الموقع.

## إعداد Cloudflare
1. أنشئ Worker باسم `muqtana-m5azn-api` وارفع `worker.js`.
2. من Worker > Settings > Variables and Secrets أضف سرّين:
   - `M5AZN_EMAIL`: بريد حساب مخازن.
   - `M5AZN_PASSWORD`: كلمة مرور حساب مخازن.
3. انشر العامل، ثم اختبر:
   - `GET /api/categories`
   - `GET /api/products`

## تنبيه
المسارات مبنية على التوثيق الذي زوّدنا به المستخدم، ولم يتم اختبار صلاحية حساب مخازن أو شكل استجابات API بعد. لا يتم إنشاء الطلبات أو تفعيل الدفع في هذه المرحلة. يسمح CORS فقط للموقع https://ibdrz.github.io.
