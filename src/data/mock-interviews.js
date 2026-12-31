// SQL Mock Interviews Data - Option A Freemium Model
// Free: 1 interview | Pro: Unlimited ($9.99/mo) | Lifetime: $49.99

window.mockInterviewsData = [
  // ============ FREE INTERVIEW ============
  {
    id: 'sql-fundamentals-free',
    // No "Explain your approach" box here or on the other timed practice
    // mocks (2026-11-22, ledger "Explain your approach" — MISS): 8 notes in
    // 1,544 written answers. It stays only on capital-one-live-sql, where a
    // live round grades the reasoning.
    title: 'SQL Fundamentals Assessment',
    company: 'General',
    role: 'Entry-Level Data Analyst',
    difficulty: 'Easy',
    totalTime: 25 * 60, // 25 minutes
    questionsCount: 4,
    isFree: true,
    description: 'Test your core SQL skills with fundamental queries. Perfect for beginners preparing for entry-level positions.',
    title_tr: 'SQL Temelleri Değerlendirmesi',
    description_tr: 'Temel sorgularla SQL becerilerini test et. Giriş seviyesi pozisyonlara hazırlanan başlangıç seviyeleri için ideal.',
    role_tr: 'Giriş Seviyesi Data Analyst',
    skills: ['SELECT', 'WHERE', 'ORDER BY', 'JOINs', 'Aggregation'],
    questions: [
      {
        id: 'free-q1',
        order: 1,
        title: 'Multi-column sort',
        title_tr: 'Çok kolonlu sıralama',
        description: 'The HR team wants a report on high earners. Find all employees with a salary over **$70,000**. Show their **name**, **department**, **position**, **salary**, and **performance_rating**. Sort by department A→Z first, then by salary within each department highest-first.',
        description_tr: 'IK ekibi yüksek kazananlar için bir rapor istiyor. Maaşı **$70,000**\'in üzerinde olan tüm çalışanları bul. **name**, **department**, **position**, **salary** ve **performance_rating** kolonlarını göster. Önce department\'a göre A→Z, sonra her department içinde salary\'e göre azalan sırada sırala.',
        timeLimit: 5 * 60,
        difficulty: 'Easy',
        points: 20,
        dataset: 'employees',
        solution: "SELECT name, department, position, salary, performance_rating FROM employees WHERE salary > 70000 ORDER BY department ASC, salary DESC",
        hints: [
          'SELECT the five columns: name, department, position, salary, performance_rating',
          'ORDER BY accepts multiple columns separated by commas — each can have its own ASC or DESC'
        ],
        hints_tr: [
          'Beş kolonu SELECT ile al: name, department, position, salary, performance_rating',
          'ORDER BY virgülle ayrılmış birden fazla kolon kabul eder — her biri kendi ASC veya DESC yönünü alabilir'
        ],
        concepts: ['SELECT', 'WHERE', 'ORDER BY', 'Multi-column sort']
      },
      {
        id: 'free-q2',
        order: 2,
        title: 'Department salary summary',
        title_tr: 'Department maaş özeti',
        description: 'Generate a salary summary for each department. Show **department**, **headcount** (number of employees), **avg_salary** (rounded to 2 decimal places), **max_salary**, and **min_salary**. Sort by average salary descending.',
        description_tr: 'Her department için bir maaş özeti üret. **department**, **headcount** (çalışan sayısı), **avg_salary** (2 ondalık basamağa yuvarlı), **max_salary** ve **min_salary** kolonlarını göster. Ortalama maaşa göre azalan sırada sırala.',
        timeLimit: 6 * 60,
        difficulty: 'Easy',
        points: 25,
        dataset: 'employees',
        solution: "SELECT department, COUNT(*) AS headcount, ROUND(AVG(salary), 2) AS avg_salary, MAX(salary) AS max_salary, MIN(salary) AS min_salary FROM employees GROUP BY department ORDER BY avg_salary DESC",
        hints: [
          'COUNT(*) gives total rows per group, AVG/MAX/MIN work on a column',
          'All four aggregate functions can sit in the same SELECT — GROUP BY still applies to all of them'
        ],
        hints_tr: [
          'COUNT(*) her gruptaki toplam satır sayısını verir; AVG/MAX/MIN bir kolon üzerinde çalışır',
          'Dört aggregate fonksiyon da aynı SELECT içinde yer alabilir — GROUP BY hepsine birden uygulanır'
        ],
        concepts: ['GROUP BY', 'COUNT', 'AVG', 'MAX', 'MIN', 'ROUND']
      },
      {
        id: 'free-q3',
        order: 3,
        title: 'High-value order report',
        title_tr: 'Yüksek tutarlı sipariş raporu',
        description: 'Customer support needs to prioritise big orders. List all orders with a total over **$200** showing the **order_id**, **customer name**, **product**, **quantity**, and **total**. Sort by total descending so the largest orders appear first.',
        description_tr: 'Müşteri destek ekibinin büyük siparişlere öncelik vermesi gerekiyor. Total\'i **$200**\'ün üzerinde olan tüm siparişleri **order_id**, **customer name**, **product**, **quantity** ve **total** kolonlarıyla listele. En büyük siparişler önce gelecek şekilde total\'e göre azalan sırada sırala.',
        timeLimit: 7 * 60,
        difficulty: 'Medium',
        points: 30,
        dataset: 'ecommerce',
        solution: "SELECT o.order_id, c.name AS customer_name, o.product, o.quantity, o.total FROM orders o JOIN customers c ON o.customer_id = c.customer_id WHERE o.total > 200 ORDER BY o.total DESC",
        hints: [
          'JOIN orders and customers on customer_id — use table aliases (o, c) to keep it readable',
          'The WHERE clause filters rows BEFORE they are returned; ORDER BY sorts the final result'
        ],
        hints_tr: [
          'orders ve customers tablolarını customer_id üzerinden JOIN et — okunabilirlik için tablo alias\'ları (o, c) kullan',
          'WHERE clause satırları döndürülmeden ÖNCE filtreler; ORDER BY sonucun nihai sıralamasını yapar'
        ],
        concepts: ['JOIN', 'WHERE', 'ORDER BY', 'Table Aliases']
      },
      {
        id: 'free-q4',
        order: 4,
        title: 'WHERE vs HAVING — high-earning departments',
        title_tr: 'WHERE vs HAVING — yüksek kazançlı department\'lar',
        description: 'Finance needs two numbers per department: the count of employees earning above **$60,000** and what percentage of the department that represents. Show **department**, **high_earners** (count above $60k), and **pct_high_earners** (rounded to 1 decimal place). Only include departments where **more than 3** employees clear the threshold. This question tests the WHERE vs HAVING distinction — one of the most commonly confused concepts in SQL.',
        description_tr: 'Finans ekibi her department için iki sayı istiyor: **$60,000**\'in üzerinde kazanan çalışan sayısı ve bunun department\'ın yüzde kaçına denk geldiği. **department**, **high_earners** ($60k üzerindeki sayı) ve **pct_high_earners** (1 ondalık basamağa yuvarlı) kolonlarını göster. Sadece eşiği aşan çalışan sayısı **3\'ten fazla** olan department\'ları dahil et. Bu soru WHERE vs HAVING ayrımını sınar — SQL\'de en sık karıştırılan kavramlardan biridir.',
        timeLimit: 8 * 60,
        difficulty: 'Medium',
        points: 25,
        dataset: 'employees',
        // 2026-09-19 (founder QA item 23): the reference solution used a
        // correlated subquery, which is not what this question teaches and is
        // what a candidate copies. SUM(CASE …) counts the high earners inside
        // one GROUP BY, COUNT(*) is the whole department, HAVING filters the
        // groups. Same result on the employees dataset (checked with SQLite).
        solution: "SELECT department,\n       SUM(CASE WHEN salary > 60000 THEN 1 ELSE 0 END) AS high_earners,\n       ROUND(100.0 * SUM(CASE WHEN salary > 60000 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_high_earners\nFROM employees\nGROUP BY department\nHAVING SUM(CASE WHEN salary > 60000 THEN 1 ELSE 0 END) > 3\nORDER BY high_earners DESC, department",
        hints: [
          'A WHERE salary > 60000 would drop the rest of each department before you can divide by its size — so count the high earners inside the group instead',
          'SUM(CASE WHEN salary > 60000 THEN 1 ELSE 0 END) counts high earners per department; COUNT(*) in the same group is the whole department',
          'HAVING filters whole groups AFTER aggregation — keep departments where that high-earner count is more than 3'
        ],
        hints_tr: [
          'WHERE salary > 60000, yüzdeyi department büyüklüğüne bölmeden önce department\'ın geri kalanını düşürür — yüksek kazananları grup içinde say',
          'SUM(CASE WHEN salary > 60000 THEN 1 ELSE 0 END) department başına yüksek kazananları sayar; aynı gruptaki COUNT(*) tüm department\'tır',
          'HAVING aggregation SONRASI grupların tamamını filtreler — yüksek kazanan sayısı 3\'ten fazla olan department\'ları tut'
        ],
        concepts: ['GROUP BY', 'HAVING', 'CASE WHEN', 'COUNT', 'Percentage']
      }
    ],
    passingScore: 60
  },

  // ============ PRO INTERVIEWS ============
  {
    id: 'data-analyst-mid',
    title: 'Data Analyst Interview',
    company: 'Tech Startup',
    role: 'Mid-Level Data Analyst',
    difficulty: 'Medium',
    totalTime: 35 * 60,
    questionsCount: 5,
    isFree: false,
    description: 'Real-world data analyst interview focusing on business insights, reporting, and data manipulation.',
    title_tr: 'Data Analyst Mülakatı',
    description_tr: 'İş öngörüleri, raporlama ve veri işleme odaklı gerçek dünya data analyst mülakatı.',
    role_tr: 'Orta Seviye Data Analyst',
    skills: ['JOINs', 'Subqueries', 'Date Functions', 'CASE WHEN', 'Window Functions'],
    questions: [
      {
        id: 'da-q1',
        order: 1,
        title: 'Monthly revenue report',
        title_tr: 'Aylık ciro raporu',
        description: 'Build a monthly revenue summary across all available data. Show the **month** (YYYY-MM format), **total_orders** (count of orders), **revenue** (sum of totals), and **avg_order_value** (rounded to 2 decimal places). Sort chronologically.',
        description_tr: 'Tüm mevcut veri üzerinden aylık ciro özeti oluştur. **month** (YYYY-MM formatında), **total_orders** (sipariş sayısı), **revenue** (total\'lerin toplamı) ve **avg_order_value** (2 ondalık basamağa yuvarlı) kolonlarını göster. Kronolojik sırala.',
        timeLimit: 6 * 60,
        difficulty: 'Easy',
        points: 15,
        dataset: 'ecommerce',
        solution: "SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS total_orders, SUM(total) AS revenue, ROUND(AVG(total), 2) AS avg_order_value FROM orders GROUP BY month ORDER BY month",
        hints: [
          "strftime('%Y-%m', order_date) formats a date column as YYYY-MM",
          'You can use multiple aggregate functions (COUNT, SUM, AVG) in the same GROUP BY query'
        ],
        hints_tr: [
          "strftime('%Y-%m', order_date) bir tarih kolonunu YYYY-MM formatına çevirir",
          'Aynı GROUP BY sorgusu içinde birden fazla aggregate fonksiyon (COUNT, SUM, AVG) kullanabilirsin'
        ],
        concepts: ['Date Functions', 'strftime', 'COUNT', 'SUM', 'AVG', 'GROUP BY']
      },
      {
        id: 'da-q2',
        order: 2,
        title: 'Customer Segmentation',
        title_tr: 'Müşteri segmentasyonu',
        description: 'Categorize customers by total spending: **"VIP"** (>$500), **"Regular"** ($100-$500), **"Low"** (<$100). Show customer name and category.',
        description_tr: 'Müşterileri toplam harcamalarına göre sınıflandır: **"VIP"** (>$500), **"Regular"** ($100-$500), **"Low"** (<$100). Müşteri adını ve kategoriyi göster.',
        timeLimit: 7 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'ecommerce',
        solution: "SELECT c.name, CASE WHEN COALESCE(SUM(o.total), 0) > 500 THEN 'VIP' WHEN COALESCE(SUM(o.total), 0) >= 100 THEN 'Regular' ELSE 'Low' END as category FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.customer_id, c.name",
        hints: [
          'Use CASE WHEN for categorization',
          'LEFT JOIN includes customers with no orders'
        ],
        hints_tr: [
          'Sınıflandırma için CASE WHEN kullan',
          'LEFT JOIN sipariş vermemiş müşterileri de dahil eder'
        ],
        concepts: ['CASE WHEN', 'LEFT JOIN', 'COALESCE', 'GROUP BY']
      },
      {
        id: 'da-q3',
        order: 3,
        title: 'Inactive Customers',
        title_tr: 'Aktif olmayan müşteriler',
        description: 'Find customers who registered but have **never placed an order**. Show their name, email, and signup date.',
        description_tr: 'Kayıt olmuş ancak **hiç sipariş vermemiş** müşterileri bul. Adlarını, email\'lerini ve kayıt tarihlerini göster.',
        timeLimit: 6 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'ecommerce',
        solution: "SELECT c.name, c.email, c.signup_date FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL",
        hints: [
          'LEFT JOIN keeps all customers',
          'NULL check finds those without orders'
        ],
        hints_tr: [
          'LEFT JOIN tüm müşterileri korur',
          'NULL kontrolü siparişi olmayanları bulur'
        ],
        concepts: ['LEFT JOIN', 'NULL Check', 'Filtering']
      },
      {
        id: 'da-q4',
        order: 4,
        title: 'Customer revenue ranking',
        title_tr: 'Müşteri ciro sıralaması',
        description: 'Rank **all customers** by total spending and show each customer\'s revenue share. Show **revenue_rank**, **customer name**, **total_spent**, and **pct_of_total** (their percentage of total company revenue, rounded to 2 decimal places). Unlike a simple TOP 5, this ranks all customers and calculates each one\'s contribution — which requires both RANK and a grand-total window.',
        description_tr: '**Tüm müşterileri** toplam harcamaya göre sırala ve her birinin ciro payını göster. **revenue_rank**, **customer name**, **total_spent** ve **pct_of_total** (toplam şirket cirosundaki yüzdesi, 2 ondalık basamağa yuvarlı) kolonlarını göster. Basit bir TOP 5\'in aksine bu, tüm müşterileri sıralar ve her birinin katkısını hesaplar — hem RANK hem de bir grand-total window gerektirir.',
        timeLimit: 10 * 60,
        difficulty: 'Hard',
        points: 25,
        dataset: 'ecommerce',
        solution: "WITH customer_revenue AS (SELECT c.customer_id, c.name, SUM(o.total) AS total_spent FROM customers c JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.customer_id, c.name) SELECT RANK() OVER (ORDER BY total_spent DESC) AS revenue_rank, name, total_spent, ROUND(100.0 * total_spent / SUM(total_spent) OVER (), 2) AS pct_of_total FROM customer_revenue ORDER BY revenue_rank",
        hints: [
          'Use a CTE to first aggregate total_spent per customer',
          'RANK() OVER (ORDER BY total_spent DESC) gives the ranking',
          'SUM(total_spent) OVER () — with no ORDER BY and no PARTITION BY — computes the grand total across all rows',
          'Divide each customer total by the grand total and multiply by 100'
        ],
        hints_tr: [
          'Önce müşteri başına total_spent\'i bir CTE ile aggregate et',
          'RANK() OVER (ORDER BY total_spent DESC) sıralamayı verir',
          'SUM(total_spent) OVER () — ORDER BY ve PARTITION BY olmadan — tüm satırlar üzerinden grand total\'i hesaplar',
          'Her müşterinin total\'ini grand total\'e böl ve 100 ile çarp'
        ],
        concepts: ['RANK', 'SUM() OVER', 'Grand Total Window', 'CTE', 'Percentage of Total']
      },
      {
        id: 'da-q5',
        order: 5,
        title: 'Month-over-month revenue change',
        title_tr: 'Ay üstüne ay ciro değişimi',
        description: 'For every month in the dataset, calculate the **absolute revenue change** versus the previous month. Show **month** (YYYY-MM), **revenue**, **prev_revenue**, and **revenue_change** (current minus previous, rounded to 2 decimal places). Exclude the first month — it has no previous month to compare.',
        description_tr: 'Veri setindeki her ay için bir önceki aya göre **mutlak ciro değişimini** hesapla. **month** (YYYY-MM), **revenue**, **prev_revenue** ve **revenue_change** (mevcut eksi önceki, 2 ondalık basamağa yuvarlı) kolonlarını göster. İlk ayı hariç tut — karşılaştırılacak önceki ayı yok.',
        timeLimit: 9 * 60,
        difficulty: 'Hard',
        points: 20,
        dataset: 'ecommerce',
        solution: "SELECT month, revenue, prev_revenue, ROUND(revenue - prev_revenue, 2) AS revenue_change FROM (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue, LAG(SUM(total)) OVER (ORDER BY strftime('%Y-%m', order_date)) AS prev_revenue FROM orders GROUP BY month) WHERE prev_revenue IS NOT NULL ORDER BY month",
        hints: [
          'First aggregate revenue by month in a subquery or CTE',
          'LAG(SUM(total)) inside the same window as GROUP BY — apply the window OVER the aggregated result',
          'Filter WHERE prev_revenue IS NOT NULL to drop the first row',
          'Revenue change = revenue - prev_revenue (no division needed — this is absolute, not percentage)'
        ],
        hints_tr: [
          'Önce bir subquery veya CTE içinde aya göre ciroyu aggregate et',
          'LAG(SUM(total)) — GROUP BY ile aynı window içinde — window\'u aggregate edilmiş sonucun ÜZERİNDE uygula',
          'İlk satırı düşürmek için WHERE prev_revenue IS NOT NULL filtrele',
          'Ciro değişimi = revenue - prev_revenue (bölme gerekmez — bu mutlak değer, yüzde değil)'
        ],
        concepts: ['LAG', 'Window over aggregate', 'Subquery', 'Date Functions', 'NULL filtering']
      }
    ],
    passingScore: 60
  },

  {
    id: 'backend-engineer-sql',
    title: 'Backend Engineer SQL Round',
    company: 'SaaS Company',
    role: 'Backend Engineer',
    difficulty: 'Hard',
    totalTime: 40 * 60,
    questionsCount: 5,
    isFree: false,
    description: 'Technical SQL interview for backend roles. Focus on complex queries, data integrity, and performance.',
    title_tr: 'Backend Engineer SQL Turu',
    description_tr: 'Backend rolleri için teknik SQL mülakatı. Karmaşık sorgular, veri bütünlüğü ve performans odaklı.',
    role_tr: 'Backend Engineer',
    skills: ['Complex JOINs', 'Subqueries', 'Window Functions', 'Data Integrity', 'Self-JOINs'],
    questions: [
      {
        id: 'be-q1',
        order: 1,
        title: 'Multi-table completed orders',
        title_tr: 'Çok tablolu tamamlanmış siparişler',
        description: 'Get a complete order summary: **order_id**, **customer name**, **product**, and **order total**. Only include orders with status = **\'completed\'** (lowercase). Sort by order_id ascending.',
        description_tr: 'Eksiksiz bir sipariş özeti çıkar: **order_id**, **customer name**, **product** ve **order total**. Sadece status = **\'completed\'** (küçük harf) olan siparişleri dahil et. order_id\'ye göre artan sırada sırala.',
        timeLimit: 7 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'ecommerce',
        solution: "SELECT o.order_id, c.name AS customer_name, o.product, o.total FROM orders o JOIN customers c ON o.customer_id = c.customer_id WHERE o.status = 'completed' ORDER BY o.order_id",
        hints: [
          'JOIN orders and customers on customer_id',
          "Status values in the data are lowercase — use WHERE o.status = 'completed' not 'Completed'"
        ],
        hints_tr: [
          'orders ve customers tablolarını customer_id üzerinden JOIN et',
          "Veri içindeki status değerleri küçük harftir — WHERE o.status = 'completed' kullan, 'Completed' değil"
        ],
        concepts: ['JOIN', 'WHERE', 'Status filter', 'Table Aliases']
      },
      {
        id: 'be-q2',
        order: 2,
        title: 'Above Average Query',
        title_tr: 'Ortalama üstü sorgu',
        description: 'Find employees who earn **more than the average salary in their department**. Show name, department, salary, and department average.',
        description_tr: '**Kendi department\'larındaki ortalama maaştan daha fazla** kazanan çalışanları bul. Adı, department\'ı, salary\'i ve department ortalamasını göster.',
        timeLimit: 8 * 60,
        difficulty: 'Hard',
        points: 25,
        dataset: 'employees',
        solution: "SELECT e.name, e.department, e.salary, dept_avg.avg_sal FROM employees e JOIN (SELECT department, AVG(salary) as avg_sal FROM employees GROUP BY department) dept_avg ON e.department = dept_avg.department WHERE e.salary > dept_avg.avg_sal",
        hints: [
          'Subquery calculates average per department',
          'JOIN to compare individual vs average'
        ],
        hints_tr: [
          'Subquery her department için ortalamayı hesaplar',
          'Bireysel ve ortalama karşılaştırmak için JOIN kullan'
        ],
        concepts: ['Subquery', 'JOIN', 'AVG', 'Comparison']
      },
      {
        id: 'be-q3',
        order: 3,
        title: 'Employee–manager lookup (self-join)',
        title_tr: 'Çalışan–yönetici eşleştirme (self-join)',
        description: 'The org-chart tool needs manager names. For each employee, show their **name**, **department**, and their **manager_name**. Employees with no manager (NULL manager_id) should show **\'No Manager\'**. This is the **self-join pattern** — joining the employees table to itself using manager_id → emp_id.',
        description_tr: 'Organizasyon şeması aracı yönetici adlarına ihtiyaç duyuyor. Her çalışan için **name**, **department** ve **manager_name** göster. Yöneticisi olmayan (NULL manager_id) çalışanlar için **\'No Manager\'** göster. Bu, **self-join kalıbıdır** — employees tablosunu manager_id → emp_id üzerinden kendisiyle birleştirir.',
        timeLimit: 8 * 60,
        difficulty: 'Hard',
        points: 20,
        dataset: 'employees',
        solution: "SELECT e.name AS employee_name, e.department, COALESCE(m.name, 'No Manager') AS manager_name FROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id ORDER BY e.department, e.name",
        hints: [
          'Alias the same table twice: employees e (worker) and employees m (manager)',
          'JOIN condition: e.manager_id = m.emp_id — each employee\'s manager_id points to another employee\'s emp_id',
          'Use LEFT JOIN so employees with NULL manager_id still appear',
          "COALESCE(m.name, 'No Manager') returns the manager name, or 'No Manager' when NULL"
        ],
        hints_tr: [
          'Aynı tabloya iki farklı alias ver: employees e (çalışan) ve employees m (yönetici)',
          'JOIN koşulu: e.manager_id = m.emp_id — her çalışanın manager_id\'si başka bir çalışanın emp_id\'sine işaret eder',
          'NULL manager_id\'ye sahip çalışanların da görünmesi için LEFT JOIN kullan',
          "COALESCE(m.name, 'No Manager') yönetici adını döndürür, NULL ise 'No Manager' döndürür"
        ],
        concepts: ['Self-JOIN', 'LEFT JOIN', 'COALESCE', 'Table Aliases', 'Hierarchy']
      },
      {
        id: 'be-q4',
        order: 4,
        title: 'Running Total',
        title_tr: 'Kümülatif toplam',
        description: 'Calculate the **running total of daily revenue**. Show order_date, daily total, and cumulative total.',
        description_tr: '**Günlük cironun kümülatif toplamını** hesapla. order_date, günlük total ve kümülatif total\'i göster.',
        timeLimit: 9 * 60,
        difficulty: 'Hard',
        points: 20,
        dataset: 'ecommerce',
        solution: "SELECT order_date, SUM(total) as daily_revenue, SUM(SUM(total)) OVER (ORDER BY order_date ROWS UNBOUNDED PRECEDING) as running_total FROM orders GROUP BY order_date ORDER BY order_date",
        hints: [
          'First GROUP BY date, then apply window function',
          'SUM() OVER (ORDER BY ...) creates running total'
        ],
        hints_tr: [
          'Önce tarihe göre GROUP BY yap, sonra window function uygula',
          'SUM() OVER (ORDER BY ...) kümülatif toplam üretir'
        ],
        concepts: ['Window Functions', 'Running Total', 'GROUP BY']
      },
      {
        id: 'be-q5',
        order: 5,
        title: 'Duplicate email detection',
        title_tr: 'Yinelenen email tespiti',
        description: 'A data quality check has flagged potential duplicate accounts. Find all **email addresses shared by more than one customer**. Show the **email**, the **duplicate_count**, and a **customer_names** list (comma-separated) of everyone using that email. Sort by duplicate count descending. In production, this query would feed an alert pipeline.',
        description_tr: 'Bir veri kalitesi kontrolü olası yinelenen hesapları işaretledi. **Birden fazla müşteri tarafından paylaşılan tüm email adreslerini** bul. **email**, **duplicate_count** ve o email\'i kullanan herkesin virgülle ayrılmış **customer_names** listesini göster. duplicate count\'a göre azalan sırada sırala. Production\'da bu sorgu bir alert pipeline\'ını besleyebilir.',
        timeLimit: 9 * 60,
        difficulty: 'Medium',
        points: 15,
        dataset: 'ecommerce',
        solution: "SELECT email, COUNT(*) AS duplicate_count, GROUP_CONCAT(name, ', ') AS customer_names FROM customers GROUP BY email HAVING COUNT(*) > 1 ORDER BY duplicate_count DESC",
        hints: [
          'GROUP BY email collapses all customers sharing the same email into one row',
          'HAVING COUNT(*) > 1 keeps only groups with duplicates — WHERE would not work here (it runs before aggregation)',
          'GROUP_CONCAT(name, \', \') concatenates all names in the group into a single string'
        ],
        hints_tr: [
          'GROUP BY email aynı email\'i paylaşan tüm müşterileri tek bir satıra indirger',
          'HAVING COUNT(*) > 1 sadece yinelenen grupları tutar — WHERE burada çalışmaz (aggregation öncesinde devreye girer)',
          'GROUP_CONCAT(name, \', \') gruptaki tüm adları tek bir string\'de birleştirir'
        ],
        concepts: ['GROUP BY', 'HAVING', 'GROUP_CONCAT', 'Duplicate Detection', 'Data Quality']
      }
    ],
    passingScore: 55
  },

  {
    id: 'faang-sql-interview',
    // Renamed 2026-09-21 (founder QA): "FAANG-Style" named companies we hold
    // no source for. The questions are hard general practice, and now say so.
    title: 'Hard SQL Interview',
    company: 'General',
    role: 'Software Engineer / Data Engineer',
    difficulty: 'Hard',
    totalTime: 50 * 60,
    questionsCount: 5,
    isFree: false,
    description: 'A hard general-practice SQL interview: advanced concepts and edge-case handling. Not modelled on any one company.',
    title_tr: 'Zor SQL Mülakatı',
    description_tr: 'Zorlu, genel pratik bir SQL mülakatı: ileri seviye kavramlar ve uç durum yönetimi. Belirli bir şirketin mülakatını örnek almaz.',
    role_tr: 'Software Engineer / Data Engineer',
    skills: ['Advanced Window Functions', 'CTEs', 'Complex Subqueries', 'Self-JOINs', 'Edge Cases'],
    questions: [
      {
        id: 'faang-q1',
        order: 1,
        title: 'Second highest salary',
        title_tr: 'İkinci en yüksek maaş',
        description: 'Find the **second highest distinct salary** in the employees table. Return a single column called **second_highest**. If every employee earns the same salary (no second distinct value), return NULL. Write the solution using **DENSE_RANK** — the approach expected in a senior interview — rather than a nested MAX subquery.',
        description_tr: 'employees tablosundaki **ikinci en yüksek farklı maaşı** bul. **second_highest** adında tek bir kolon döndür. Her çalışan aynı maaşı kazanıyorsa (ikinci bir farklı değer yoksa) NULL döndür. Çözümü iç içe bir MAX subquery yerine **DENSE_RANK** ile yaz — senior bir mülakatta beklenen yaklaşım budur.',
        timeLimit: 7 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'employees',
        solution: "SELECT salary AS second_highest FROM (SELECT DISTINCT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk FROM employees) WHERE rnk = 2",
        hints: [
          'DISTINCT first — you want the second highest salary value, not the second highest row',
          'DENSE_RANK() OVER (ORDER BY salary DESC) gives rank 1 to the highest, 2 to the next distinct value',
          'Wrap in a subquery and filter WHERE rnk = 2',
          'If no second distinct salary exists, the outer query returns no rows — which is equivalent to NULL'
        ],
        hints_tr: [
          'Önce DISTINCT — ikinci en yüksek satırı değil, ikinci en yüksek maaş değerini istiyorsun',
          'DENSE_RANK() OVER (ORDER BY salary DESC) en yükseğe rank 1, bir sonraki farklı değere 2 verir',
          'Bir subquery içine sar ve WHERE rnk = 2 ile filtrele',
          'İkinci farklı bir maaş yoksa dış sorgu hiçbir satır döndürmez — bu NULL\'a eşdeğerdir'
        ],
        concepts: ['DENSE_RANK', 'DISTINCT', 'Subquery', 'NULL handling', 'Window Functions']
      },
      {
        id: 'faang-q2',
        order: 2,
        title: 'Consecutive Orders',
        title_tr: 'Ardışık siparişler',
        description: 'Find customers who placed orders on **at least 2 consecutive days**. Show customer name and their consecutive dates.',
        description_tr: '**En az 2 ardışık günde** sipariş veren müşterileri bul. Müşteri adını ve ardışık tarihlerini göster.',
        timeLimit: 12 * 60,
        difficulty: 'Hard',
        points: 25,
        dataset: 'ecommerce',
        solution: "SELECT DISTINCT c.name, o1.order_date as day1, o2.order_date as day2 FROM orders o1 JOIN orders o2 ON o1.customer_id = o2.customer_id AND DATE(o2.order_date) = DATE(o1.order_date, '+1 day') JOIN customers c ON o1.customer_id = c.customer_id",
        hints: [
          'Self-join orders to compare dates',
          "DATE(date, '+1 day') adds one day"
        ],
        hints_tr: [
          'Tarihleri karşılaştırmak için orders tablosuna self-join yap',
          "DATE(date, '+1 day') bir gün ekler"
        ],
        concepts: ['Self-JOIN', 'Date Arithmetic', 'DISTINCT']
      },
      {
        id: 'faang-q3',
        order: 3,
        title: 'Longest-tenured employee per department',
        title_tr: 'Department başına en kıdemli çalışan',
        description: 'Find the **most tenured employee in each department** — the one who joined earliest. Show **department**, **name**, **hire_date**, and **years_tenure** (years since hire_date, rounded to 1 decimal). Handle ties: if two people share the same earliest hire_date, show both. This is a PARTITION BY pattern with ascending date order — different from salary ranking.',
        description_tr: '**Her department\'taki en kıdemli çalışanı** bul — en erken işe başlayan kişi. **department**, **name**, **hire_date** ve **years_tenure** (hire_date\'ten bu yana geçen yıl, 1 ondalık basamağa yuvarlı) göster. Eşitlikleri ele al: en erken hire_date\'i paylaşan iki kişi varsa ikisini de göster. Bu artan tarih sırasıyla bir PARTITION BY kalıbıdır — maaş sıralamasından farklıdır.',
        timeLimit: 10 * 60,
        difficulty: 'Hard',
        points: 20,
        dataset: 'employees',
        solution: "SELECT department, name, hire_date, ROUND((julianday('now') - julianday(hire_date)) / 365.25, 1) AS years_tenure FROM (SELECT *, RANK() OVER (PARTITION BY department ORDER BY hire_date ASC) AS rk FROM employees) WHERE rk = 1 ORDER BY years_tenure DESC",
        hints: [
          'RANK() OVER (PARTITION BY department ORDER BY hire_date ASC) — ASC because the earliest date = most tenure',
          'Use RANK() not ROW_NUMBER() to surface tied employees with the same hire_date',
          'julianday() converts a date string to a day number; subtract to get the difference',
          'Divide by 365.25 (not 365) to account for leap years'
        ],
        hints_tr: [
          'RANK() OVER (PARTITION BY department ORDER BY hire_date ASC) — ASC çünkü en erken tarih = en yüksek kıdem',
          'Aynı hire_date\'e sahip eşit çalışanları yüzeye çıkarmak için ROW_NUMBER() yerine RANK() kullan',
          'julianday() bir tarih string\'ini gün sayısına çevirir; farkı almak için çıkarma yap',
          'Artık yılları hesaba katmak için 365 yerine 365.25\'e böl'
        ],
        concepts: ['RANK', 'PARTITION BY', 'Date Arithmetic', 'julianday', 'Tie handling']
      },
      {
        id: 'faang-q4',
        order: 4,
        title: 'Gap to Next',
        title_tr: 'Bir sonrakine fark',
        description: 'For each employee, find the **salary gap** to the next highest earner in their department. Show name, salary, and gap.',
        description_tr: 'Her çalışan için kendi department\'ındaki bir sonraki yüksek kazanana **maaş farkını** bul. Adı, salary\'i ve farkı göster.',
        timeLimit: 10 * 60,
        difficulty: 'Hard',
        points: 20,
        dataset: 'employees',
        solution: "SELECT name, department, salary, LEAD(salary) OVER (PARTITION BY department ORDER BY salary) - salary as gap_to_next FROM employees ORDER BY department, salary",
        hints: [
          'LEAD() gets next row value',
          'PARTITION BY for within-department'
        ],
        hints_tr: [
          'LEAD() bir sonraki satırın değerini alır',
          'Department içinde kalmak için PARTITION BY kullan'
        ],
        concepts: ['Window Functions', 'LEAD', 'PARTITION BY']
      },
      {
        id: 'faang-q5',
        order: 5,
        title: 'Percentile and quartile ranking',
        title_tr: 'Yüzdelik ve çeyreklik sıralama',
        description: 'Categorise every order by two different distribution metrics. Show **order_id**, **total**, **percentile** (0–100, using PERCENT_RANK, rounded to the nearest integer), and **quartile** (1–4, using NTILE). Sort by total descending. Understanding the difference between PERCENT_RANK and NTILE is a real senior interview differentiator — PERCENT_RANK places rows in relative position, NTILE divides them into equal-sized buckets.',
        description_tr: 'Her siparişi iki farklı dağılım metriğine göre sınıflandır. **order_id**, **total**, **percentile** (0–100, PERCENT_RANK ile, en yakın tam sayıya yuvarlı) ve **quartile** (1–4, NTILE ile) göster. total\'e göre azalan sırada sırala. PERCENT_RANK ile NTILE arasındaki farkı anlamak senior mülakatlarında gerçek bir ayrım noktasıdır — PERCENT_RANK satırları göreli konuma yerleştirir, NTILE onları eşit boyutlu kovalara böler.',
        timeLimit: 11 * 60,
        difficulty: 'Hard',
        points: 15,
        dataset: 'ecommerce',
        solution: "SELECT order_id, total, ROUND(PERCENT_RANK() OVER (ORDER BY total) * 100, 0) AS percentile, NTILE(4) OVER (ORDER BY total) AS quartile FROM orders ORDER BY total DESC",
        hints: [
          'PERCENT_RANK() returns a value from 0.0 to 1.0 — multiply by 100 and ROUND() to get 0–100',
          'NTILE(4) splits rows into 4 equal buckets (quartiles): 1 = bottom 25%, 4 = top 25%',
          'Both functions use the same ORDER BY total — they can share the same window expression',
          'The first row (lowest total) gets PERCENT_RANK = 0.0; the last gets 1.0'
        ],
        hints_tr: [
          'PERCENT_RANK() 0.0 ile 1.0 arasında bir değer döndürür — 0–100 elde etmek için 100 ile çarp ve ROUND() uygula',
          'NTILE(4) satırları 4 eşit kovaya (quartile) böler: 1 = en alttaki %25, 4 = en üstteki %25',
          'Her iki fonksiyon da aynı ORDER BY total\'i kullanır — aynı window ifadesini paylaşabilirler',
          'İlk satır (en düşük total) PERCENT_RANK = 0.0 alır; sonuncu 1.0 alır'
        ],
        concepts: ['PERCENT_RANK', 'NTILE', 'Window Functions', 'Percentile vs Quartile']
      }
    ],
    passingScore: 50
  },

  {
    id: 'business-analyst-sql',
    title: 'Business Analyst SQL Test',
    company: 'E-commerce Corp',
    role: 'Business Analyst',
    difficulty: 'Medium',
    totalTime: 30 * 60,
    questionsCount: 5,
    isFree: false,
    description: 'Business-focused SQL interview emphasizing KPIs, reporting, and actionable business insights.',
    title_tr: 'Business Analyst SQL Sınavı',
    description_tr: 'KPI\'lar, raporlama ve aksiyona dönüşebilir iş öngörülerine odaklanan iş odaklı SQL mülakatı.',
    role_tr: 'Business Analyst',
    skills: ['Reporting', 'KPIs', 'Aggregation', 'Percentages', 'Business Logic'],
    questions: [
      {
        id: 'ba-q1',
        order: 1,
        title: 'Daily customer and order metrics',
        title_tr: 'Günlük müşteri ve sipariş metrikleri',
        description: 'Build a daily dashboard row. For each order date, show the **order_date**, number of **unique_customers**, total **orders**, and **avg_order_value** (rounded to 2 decimal places). Sort by date ascending. This combines COUNT(*), COUNT(DISTINCT), and AVG in a single GROUP BY — a standard business reporting pattern.',
        description_tr: 'Günlük bir dashboard satırı oluştur. Her sipariş tarihi için **order_date**, **unique_customers** sayısı, toplam **orders** ve **avg_order_value** (2 ondalık basamağa yuvarlı) kolonlarını göster. Tarihe göre artan sırada sırala. Bu, tek bir GROUP BY içinde COUNT(*), COUNT(DISTINCT) ve AVG\'yi birleştirir — standart bir iş raporlama kalıbıdır.',
        timeLimit: 6 * 60,
        difficulty: 'Easy',
        points: 15,
        dataset: 'ecommerce',
        solution: "SELECT order_date, COUNT(DISTINCT customer_id) AS unique_customers, COUNT(*) AS orders, ROUND(AVG(total), 2) AS avg_order_value FROM orders GROUP BY order_date ORDER BY order_date",
        hints: [
          'COUNT(*) counts all rows (orders); COUNT(DISTINCT customer_id) counts unique customers',
          'AVG(total) calculates the mean order value — ROUND(..., 2) keeps it to 2 decimal places',
          'All three aggregate functions sit in the same SELECT with the same GROUP BY'
        ],
        hints_tr: [
          'COUNT(*) tüm satırları sayar (siparişler); COUNT(DISTINCT customer_id) benzersiz müşterileri sayar',
          'AVG(total) ortalama sipariş değerini hesaplar — ROUND(..., 2) 2 ondalık basamağa yuvarlar',
          'Üç aggregate fonksiyonun üçü de aynı SELECT içinde, aynı GROUP BY ile yer alır'
        ],
        concepts: ['COUNT DISTINCT', 'COUNT', 'AVG', 'GROUP BY', 'DAU metrics']
      },
      {
        id: 'ba-q2',
        order: 2,
        title: 'Average order value by country',
        title_tr: 'Ülkeye göre ortalama sipariş değeri',
        description: 'Calculate the **Average Order Value (AOV)** for each country. Show the **country** (from the orders table), the **order_count**, and **aov** rounded to 2 decimal places. Sort by AOV descending. Note: country is stored on the order, not the customer.',
        description_tr: 'Her ülke için **Average Order Value (AOV)** değerini hesapla. **country** (orders tablosundan), **order_count** ve 2 ondalık basamağa yuvarlanmış **aov** kolonlarını göster. AOV\'ye göre azalan sırada sırala. Not: country, customer\'da değil order üzerinde tutulur.',
        timeLimit: 6 * 60,
        difficulty: 'Easy',
        points: 20,
        dataset: 'ecommerce',
        solution: "SELECT country, COUNT(*) AS order_count, ROUND(AVG(total), 2) AS aov FROM orders GROUP BY country ORDER BY aov DESC",
        hints: [
          'The country column lives on the orders table — no JOIN needed',
          'GROUP BY country, then apply COUNT(*) and AVG(total)',
          'ROUND(..., 2) keeps AOV to 2 decimal places'
        ],
        hints_tr: [
          'country kolonu orders tablosunda — JOIN gerekmez',
          'GROUP BY country yap, sonra COUNT(*) ve AVG(total) uygula',
          'ROUND(..., 2) AOV\'yi 2 ondalık basamakta tutar'
        ],
        concepts: ['GROUP BY', 'AVG', 'COUNT', 'ROUND', 'Business Metrics']
      },
      {
        id: 'ba-q3',
        order: 3,
        title: 'Repeat Purchase Rate',
        title_tr: 'Tekrar satın alma oranı',
        description: 'Calculate the **percentage of customers** who have placed more than one order. Return a single percentage value.',
        description_tr: 'Birden fazla sipariş vermiş **müşterilerin yüzdesini** hesapla. Tek bir yüzde değeri döndür.',
        timeLimit: 8 * 60,
        difficulty: 'Medium',
        points: 25,
        dataset: 'ecommerce',
        solution: "SELECT ROUND(100.0 * SUM(CASE WHEN order_count > 1 THEN 1 ELSE 0 END) / COUNT(*), 2) as repeat_rate FROM (SELECT customer_id, COUNT(*) as order_count FROM orders GROUP BY customer_id)",
        hints: [
          'First count orders per customer',
          'Then calculate % with more than 1'
        ],
        hints_tr: [
          'Önce müşteri başına sipariş sayısını hesapla',
          'Sonra 1\'den fazla olan oranını hesapla'
        ],
        concepts: ['Subquery', 'CASE WHEN', 'Percentage Calculation']
      },
      {
        id: 'ba-q4',
        order: 4,
        title: 'Order Status Breakdown',
        title_tr: 'Sipariş statüsü dağılımı',
        description: 'Show the **count and percentage** of orders in each status (pending, completed, cancelled).',
        description_tr: 'Her statü (pending, completed, cancelled) için **sipariş sayısını ve yüzdesini** göster.',
        timeLimit: 6 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'ecommerce',
        solution: "SELECT status, COUNT(*) as count, ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM orders), 2) as percentage FROM orders GROUP BY status ORDER BY count DESC",
        hints: [
          'Subquery gets total count',
          'Calculate percentage for each status'
        ],
        hints_tr: [
          'Subquery toplam sayıyı verir',
          'Her statü için yüzdeyi hesapla'
        ],
        concepts: ['GROUP BY', 'Subquery', 'Percentage']
      },
      {
        id: 'ba-q5',
        order: 5,
        title: 'Revenue and orders by day of week',
        title_tr: 'Haftanın günü bazında ciro ve siparişler',
        description: 'The marketing team wants to know which days drive the most business. For each day of the week show: **day_num** (0=Sunday, 6=Saturday), **day_name**, **total_orders**, **total_revenue**, and **avg_order_value** (rounded to 2 decimal places). Sort by day_num so the week reads in order. This requires SQLite date functions plus CASE WHEN to translate numbers to names.',
        description_tr: 'Pazarlama ekibi hangi günlerin en çok iş ürettiğini bilmek istiyor. Haftanın her günü için göster: **day_num** (0=Sunday, 6=Saturday), **day_name**, **total_orders**, **total_revenue** ve **avg_order_value** (2 ondalık basamağa yuvarlı). Hafta sırayla okunacak şekilde day_num\'a göre sırala. Bu, SQLite tarih fonksiyonlarını ve sayıları gün adlarına çevirmek için CASE WHEN gerektirir.',
        timeLimit: 7 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'ecommerce',
        solution: "SELECT CAST(strftime('%w', order_date) AS INTEGER) AS day_num, CASE CAST(strftime('%w', order_date) AS INTEGER) WHEN 0 THEN 'Sunday' WHEN 1 THEN 'Monday' WHEN 2 THEN 'Tuesday' WHEN 3 THEN 'Wednesday' WHEN 4 THEN 'Thursday' WHEN 5 THEN 'Friday' ELSE 'Saturday' END AS day_name, COUNT(*) AS total_orders, ROUND(SUM(total), 2) AS total_revenue, ROUND(AVG(total), 2) AS avg_order_value FROM orders GROUP BY day_num ORDER BY day_num",
        hints: [
          "strftime('%w', order_date) returns the day-of-week as a text character ('0'=Sunday) — CAST to INTEGER first",
          'CASE WHEN maps each integer to a day name — cover all 7 values (0–6)',
          'GROUP BY day_num, then use COUNT(*), SUM(total), AVG(total) for the three metrics'
        ],
        hints_tr: [
          "strftime('%w', order_date) haftanın gününü metin karakteri olarak döndürür ('0'=Sunday) — önce INTEGER\'a CAST et",
          'CASE WHEN her tam sayıyı bir gün adına eşler — 7 değeri de (0–6) kapsa',
          'GROUP BY day_num yap, sonra üç metrik için COUNT(*), SUM(total), AVG(total) kullan'
        ],
        concepts: ['Date Functions', 'strftime', 'CASE WHEN', 'CAST', 'GROUP BY', 'Multiple Aggregates']
      }
    ],
    passingScore: 60
  },

  {
    id: 'senior-data-engineer',
    title: 'Senior Data Engineer Interview',
    company: 'Fintech',
    role: 'Senior Data Engineer',
    difficulty: 'Hard',
    totalTime: 55 * 60,
    questionsCount: 5,
    isFree: false,
    description: 'Advanced SQL interview for senior positions. Focus on optimization, complex transformations, and analytics.',
    title_tr: 'Senior Data Engineer Mülakatı',
    description_tr: 'Üst düzey pozisyonlar için ileri seviye SQL mülakatı. Optimizasyon, karmaşık dönüşümler ve analitik odaklı.',
    role_tr: 'Senior Data Engineer',
    skills: ['Advanced Window Functions', 'CTEs', 'Performance', 'Complex Analytics', 'Data Quality'],
    questions: [
      {
        id: 'sde-q1',
        order: 1,
        title: '7-day rolling average revenue',
        title_tr: '7 günlük hareketli ciro ortalaması',
        description: 'Calculate a **7-day rolling average of daily revenue** to smooth out day-to-day noise. Show **day** (DATE format), **daily_revenue**, and **rolling_7day_avg** (rounded to 2 decimal places). The first 6 rows will have a rolling average over fewer than 7 days — that is expected. This is one of the most common advanced window frame patterns in data engineering.',
        description_tr: 'Günden güne dalgalanmaları yumuşatmak için **günlük cironun 7 günlük hareketli ortalamasını** hesapla. **day** (DATE formatında), **daily_revenue** ve **rolling_7day_avg** (2 ondalık basamağa yuvarlı) kolonlarını göster. İlk 6 satır 7\'den az gün üzerinden hareketli ortalama içerecek — bu beklenen davranıştır. Bu, data engineering\'de en yaygın ileri seviye window frame kalıplarından biridir.',
        timeLimit: 10 * 60,
        difficulty: 'Hard',
        points: 20,
        dataset: 'ecommerce',
        solution: "WITH daily AS (SELECT DATE(order_date) AS day, SUM(total) AS daily_revenue FROM orders GROUP BY DATE(order_date)) SELECT day, daily_revenue, ROUND(AVG(daily_revenue) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS rolling_7day_avg FROM daily ORDER BY day",
        hints: [
          'First aggregate to one row per day using a CTE: GROUP BY DATE(order_date)',
          'AVG() OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) is the 7-day window',
          'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW = current row + 6 previous rows = 7 rows',
          'The frame clause narrows the window — without it, AVG() OVER cumulates all prior rows'
        ],
        hints_tr: [
          'Önce bir CTE ile gün başına tek satıra aggregate et: GROUP BY DATE(order_date)',
          'AVG() OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) 7 günlük penceredir',
          'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW = mevcut satır + önceki 6 satır = 7 satır',
          'Frame clause window\'u daraltır — onsuz AVG() OVER tüm önceki satırları kümülatif toplar'
        ],
        concepts: ['Rolling Average', 'Frame Clause', 'ROWS BETWEEN', 'AVG() OVER', 'CTE']
      },
      {
        id: 'sde-q2',
        order: 2,
        title: 'Customer Cohort',
        title_tr: 'Müşteri kohortu',
        description: 'Group customers by **signup month** and calculate how many orders each cohort placed in their first 30 days. Show signup month and order count.',
        description_tr: 'Müşterileri **kayıt ayına** göre grupla ve her kohortun ilk 30 günde kaç sipariş verdiğini hesapla. Kayıt ayını ve sipariş sayısını göster.',
        timeLimit: 12 * 60,
        difficulty: 'Hard',
        points: 25,
        dataset: 'ecommerce',
        solution: "SELECT strftime('%Y-%m', c.signup_date) as cohort, COUNT(o.order_id) as orders_in_30_days FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id AND julianday(o.order_date) - julianday(c.signup_date) BETWEEN 0 AND 30 GROUP BY cohort ORDER BY cohort",
        hints: [
          'JOIN with date range condition',
          'julianday() for date math'
        ],
        hints_tr: [
          'Tarih aralığı koşuluyla JOIN yap',
          'Tarih hesabı için julianday() kullan'
        ],
        concepts: ['Cohort Analysis', 'Date Math', 'LEFT JOIN']
      },
      {
        id: 'sde-q3',
        order: 3,
        title: 'Top 10% orders with category context',
        title_tr: 'Kategori bağlamıyla en üst %10 siparişler',
        description: 'Find all orders in the **top 10% by total value**. Show **order_id**, **category**, **total**, **percentile_rank** (0–100 rounded to 1 decimal), and **category_rank** (rank within the order\'s own category by total, highest first). This combines a global percentile filter with a within-group ranking — two different window partitions on the same query.',
        description_tr: '**Total değere göre en üst %10**\'daki tüm siparişleri bul. **order_id**, **category**, **total**, **percentile_rank** (0–100, 1 ondalık basamağa yuvarlı) ve **category_rank** (siparişin kendi category\'si içinde total\'e göre rank, en yüksek önce) göster. Bu, global bir yüzdelik filtreyi grup içi sıralamayla birleştirir — aynı sorguda iki farklı window partition.',
        timeLimit: 12 * 60,
        difficulty: 'Hard',
        points: 20,
        dataset: 'ecommerce',
        solution: "SELECT order_id, category, total, ROUND(PERCENT_RANK() OVER (ORDER BY total) * 100, 1) AS percentile_rank, RANK() OVER (PARTITION BY category ORDER BY total DESC) AS category_rank FROM orders WHERE order_id IN (SELECT order_id FROM (SELECT order_id, PERCENT_RANK() OVER (ORDER BY total) AS pct FROM orders) WHERE pct >= 0.90) ORDER BY total DESC",
        hints: [
          'First identify the top-10% order_ids using a subquery: PERCENT_RANK() >= 0.90',
          'Then in the outer query, compute both window functions on the filtered set',
          'PERCENT_RANK() OVER (ORDER BY total) — no PARTITION BY — ranks across all orders globally',
          'RANK() OVER (PARTITION BY category ORDER BY total DESC) restarts the rank for each category',
          'You need two separate OVER clauses in the same SELECT — that is valid SQL'
        ],
        hints_tr: [
          'Önce bir subquery ile en üst %10 order_id\'leri belirle: PERCENT_RANK() >= 0.90',
          'Sonra dış sorguda her iki window function\'ı filtrelenmiş set üzerinde hesapla',
          'PERCENT_RANK() OVER (ORDER BY total) — PARTITION BY olmadan — tüm siparişler arasında global sıralar',
          'RANK() OVER (PARTITION BY category ORDER BY total DESC) her category için rank\'ı yeniden başlatır',
          'Aynı SELECT içinde iki farklı OVER clause kullanman gerekir — bu geçerli SQL\'dir'
        ],
        concepts: ['PERCENT_RANK', 'RANK', 'PARTITION BY', 'Multiple Windows', 'Subquery filter']
      },
      {
        id: 'sde-q4',
        order: 4,
        title: 'Gap Detection',
        title_tr: 'Boşluk tespiti',
        description: 'Find **gaps in order IDs** (missing sequence numbers). Show the start and end of each gap.',
        description_tr: '**order ID\'lerindeki boşlukları** bul (eksik sıra numaraları). Her boşluğun başlangıcını ve bitişini göster.',
        timeLimit: 12 * 60,
        difficulty: 'Very Hard',
        points: 20,
        dataset: 'ecommerce',
        solution: "SELECT order_id + 1 as gap_start, next_id - 1 as gap_end FROM (SELECT order_id, LEAD(order_id) OVER (ORDER BY order_id) as next_id FROM orders) WHERE next_id - order_id > 1",
        hints: [
          'LEAD() gets the next order_id',
          'Gap exists when difference > 1'
        ],
        hints_tr: [
          'LEAD() bir sonraki order_id\'yi alır',
          'Fark > 1 olduğunda boşluk vardır'
        ],
        concepts: ['Window Functions', 'LEAD', 'Gap Analysis']
      },
      {
        id: 'sde-q5',
        order: 5,
        title: 'Cumulative Distinct',
        title_tr: 'Kümülatif benzersiz',
        description: 'Calculate the **cumulative count of unique customers** over time. Show date and running unique customer count.',
        description_tr: 'Zaman içinde **benzersiz müşterilerin kümülatif sayısını** hesapla. Tarihi ve kümülatif benzersiz müşteri sayısını göster.',
        timeLimit: 11 * 60,
        difficulty: 'Very Hard',
        points: 15,
        dataset: 'ecommerce',
        solution: "SELECT order_date, (SELECT COUNT(DISTINCT o2.customer_id) FROM orders o2 WHERE o2.order_date <= o1.order_date) as cumulative_customers FROM (SELECT DISTINCT order_date FROM orders) o1 ORDER BY order_date",
        hints: [
          'Correlated subquery counts up to each date',
          'Cannot use simple window function for distinct'
        ],
        hints_tr: [
          'Correlated subquery her tarihe kadar sayar',
          'Distinct için basit window function kullanılamaz'
        ],
        concepts: ['Correlated Subquery', 'Cumulative Distinct', 'Advanced Analytics']
      }
    ],
    passingScore: 50
  },

  // ============ TOP 10 MOST ASKED ============
  {
    id: 'top-10-most-asked',
    // Rewritten 2026-09-21 (founder QA): the description claimed "hundreds of
    // interview reports from Meta, Google, Amazon, Netflix and Stripe" and the
    // title a measured frequency. No such source exists in docs/reads/. The ten
    // patterns are real classics; the claim about where they came from was not.
    title: 'Ten Classic SQL Interview Patterns',
    company: 'General',
    role: 'Data Analyst / Data Engineer',
    difficulty: 'Hard',
    totalTime: 90 * 60,
    questionsCount: 10,
    isFree: false,
    description: 'Ten patterns that come up again and again in data interviews — top N per group, running totals, duplicates, month-over-month growth, anti-joins, streaks, cohort retention and more. General practice, not drawn from any one company\'s interview.',
    title_tr: 'On Klasik SQL Mülakat Kalıbı',
    description_tr: 'Veri mülakatlarında tekrar tekrar çıkan on kalıp — grup içinde ilk N, kümülatif toplam, tekrarlar, aydan aya büyüme, anti-join, seri tespiti, kohort tutma ve daha fazlası. Genel pratik; belirli bir şirketin mülakatından alınmadı.',
    role_tr: 'Data Analyst / Data Engineer',
    skills: ['Window Functions', 'CTEs', 'Anti-joins', 'Running Totals', 'Retention', 'Ranking', 'Consecutive Days', 'Conditional Aggregation', 'Median'],
    questions: [
      {
        id: 'top10-q1',
        order: 1,
        title: 'Top N per group',
        title_tr: 'Grup başına Top N',
        description: 'A classic interview pattern. Find the **top 2 highest-paid employees in each department**. Show department, name, salary, and their rank within the department. Handle ties so two employees with the same salary both appear.',
        description_tr: 'Klasik bir mülakat kalıbı. **Her department\'taki en yüksek maaşlı 2 çalışanı** bul. department, name, salary ve department içindeki rank\'larını göster. Eşitlikleri ele al — aynı maaşa sahip iki çalışan da görünmeli.',
        timeLimit: 10 * 60,
        difficulty: 'Hard',
        points: 10,
        dataset: 'employees',
        solution: "SELECT department, name, salary, rnk FROM (SELECT department, name, salary, DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS rnk FROM employees) ranked WHERE rnk <= 2 ORDER BY department, rnk",
        hints: [
          'Use DENSE_RANK() not ROW_NUMBER() — ties should both appear',
          'PARTITION BY department restarts the rank for each department',
          'Filter rnk <= 2 in an outer query or subquery'
        ],
        hints_tr: [
          'ROW_NUMBER() yerine DENSE_RANK() kullan — eşit olanların ikisi de görünmeli',
          'PARTITION BY department her department için rank\'ı yeniden başlatır',
          'rnk <= 2\'yi dış sorguda veya subquery\'de filtrele'
        ],
        concepts: ['DENSE_RANK', 'PARTITION BY', 'Window Functions', 'Subquery']
      },
      {
        id: 'top10-q2',
        order: 2,
        title: 'Running total (cumulative sum)',
        title_tr: 'Kümülatif toplam (running total)',
        description: 'Calculate the **running total of revenue** across all orders, ordered by order date. Show order_id, order_date, total (for that order), and cumulative_revenue (running total up to and including that order).',
        description_tr: 'Sipariş tarihine göre sıralanmış tüm siparişler üzerinden **cironun kümülatif toplamını** hesapla. order_id, order_date, total (o sipariş için) ve cumulative_revenue (o sipariş dahil o noktaya kadar toplam) göster.',
        timeLimit: 8 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'ecommerce',
        solution: "SELECT order_id, order_date, total, SUM(total) OVER (ORDER BY order_date, order_id) AS cumulative_revenue FROM orders ORDER BY order_date, order_id",
        hints: [
          'SUM() OVER (ORDER BY ...) creates a running total',
          'Without PARTITION BY, the window covers all rows',
          'Add order_id as a tiebreaker when dates are equal'
        ],
        hints_tr: [
          'SUM() OVER (ORDER BY ...) running total üretir',
          'PARTITION BY olmadan window tüm satırları kapsar',
          'Tarihler eşit olduğunda tiebreaker olarak order_id ekle'
        ],
        concepts: ['SUM() OVER', 'Window Functions', 'Cumulative Sum']
      },
      {
        id: 'top10-q3',
        order: 3,
        title: 'Finding duplicates',
        title_tr: 'Yinelenenleri bulma',
        description: 'Find all **email addresses that are shared by more than one customer**. Return the email and how many customers share it, sorted by count descending. This tests GROUP BY + HAVING — the most commonly confused clause pair.',
        description_tr: '**Birden fazla müşteri tarafından paylaşılan tüm email adreslerini** bul. email\'i ve onu kaç müşterinin paylaştığını count\'a göre azalan sırada döndür. Bu, GROUP BY + HAVING\'i sınar — en sık karıştırılan clause çiftidir.',
        timeLimit: 6 * 60,
        difficulty: 'Easy',
        points: 10,
        dataset: 'ecommerce',
        solution: "SELECT email, COUNT(*) AS occurrences FROM customers GROUP BY email HAVING COUNT(*) > 1 ORDER BY occurrences DESC",
        hints: [
          'GROUP BY email to group per email',
          'HAVING filters after aggregation — WHERE would not work here',
          'COUNT(*) counts rows per group'
        ],
        hints_tr: [
          'Her email başına gruplamak için GROUP BY email',
          'HAVING aggregation sonrası filtreler — WHERE burada çalışmaz',
          'COUNT(*) grup başına satır sayısı verir'
        ],
        concepts: ['GROUP BY', 'HAVING', 'COUNT', 'Duplicates']
      },
      {
        id: 'top10-q4',
        order: 4,
        title: 'Employees with shared salaries',
        title_tr: 'Aynı maaşı paylaşan çalışanlar',
        description: 'Find all salaries that are **shared by more than one employee**. For each such salary, show the **salary**, how many employees **share_it**, and a comma-separated **employees_list** of their names. Order by salary descending. This tests CTE + HAVING + GROUP_CONCAT — a common pattern for detecting collisions and duplicates in real data.',
        description_tr: '**Birden fazla çalışan tarafından paylaşılan tüm maaşları** bul. Her böyle maaş için **salary**, kaç çalışanın **share_it** ettiğini ve adlarının virgülle ayrılmış **employees_list**\'ini göster. salary\'e göre azalan sırada sırala. Bu, CTE + HAVING + GROUP_CONCAT\'ı sınar — gerçek veride çakışmaları ve yinelemeleri tespit etmek için yaygın bir kalıptır.',
        timeLimit: 9 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'employees',
        solution: "WITH shared AS (SELECT salary, COUNT(*) AS share_it FROM employees GROUP BY salary HAVING COUNT(*) > 1) SELECT e.salary, s.share_it, GROUP_CONCAT(e.name, ', ') AS employees_list FROM employees e JOIN shared s ON e.salary = s.salary GROUP BY e.salary ORDER BY e.salary DESC",
        hints: [
          'Step 1 (CTE): GROUP BY salary, HAVING COUNT(*) > 1 finds salaries that appear more than once',
          'Step 2: JOIN employees back to the CTE to get the names',
          'GROUP_CONCAT(name, \', \') concatenates names within each salary group',
          'GROUP BY e.salary in the outer query collapses to one row per shared salary'
        ],
        hints_tr: [
          '1. Adım (CTE): GROUP BY salary, HAVING COUNT(*) > 1 birden fazla geçen maaşları bulur',
          '2. Adım: Adları almak için employees\'ı CTE\'ye JOIN et',
          'GROUP_CONCAT(name, \', \') her salary grubu içindeki adları birleştirir',
          'Dış sorguda GROUP BY e.salary, paylaşılan her maaş için tek satıra indirger'
        ],
        concepts: ['CTE', 'HAVING', 'GROUP_CONCAT', 'JOIN', 'Duplicate detection']
      },
      {
        id: 'top10-q5',
        order: 5,
        title: 'Month-over-month revenue growth',
        title_tr: 'Ay üstüne ay ciro büyümesi',
        description: 'Calculate the **month-over-month revenue growth rate** for each month. Show the month (YYYY-MM), that month\'s revenue, the previous month\'s revenue, and the percentage change rounded to 2 decimal places. Return NULL for the first month.',
        description_tr: 'Her ay için **ay üstüne ay ciro büyüme oranını** hesapla. month (YYYY-MM), o ayın ciroyu, önceki ayın ciroyu ve 2 ondalık basamağa yuvarlanmış yüzdelik değişim göster. İlk ay için NULL döndür.',
        timeLimit: 10 * 60,
        difficulty: 'Hard',
        points: 10,
        dataset: 'ecommerce',
        solution: "WITH monthly AS (SELECT strftime('%Y-%m', order_date) AS month, SUM(total) AS revenue FROM orders GROUP BY month) SELECT month, revenue, LAG(revenue) OVER (ORDER BY month) AS prev_revenue, ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / LAG(revenue) OVER (ORDER BY month), 2) AS pct_change FROM monthly ORDER BY month",
        hints: [
          'First aggregate revenue by month using a CTE',
          'LAG(revenue) OVER (ORDER BY month) gets the previous row',
          'Percentage change = (current - previous) / previous * 100',
          'LAG returns NULL for the first row — no special handling needed'
        ],
        hints_tr: [
          'Önce bir CTE kullanarak aya göre ciroyu aggregate et',
          'LAG(revenue) OVER (ORDER BY month) önceki satırı verir',
          'Yüzdelik değişim = (mevcut - önceki) / önceki * 100',
          'LAG ilk satır için NULL döndürür — özel bir yönetim gerekmez'
        ],
        concepts: ['LAG', 'CTE', 'Window Functions', 'Date Functions', 'Percentage Change']
      },
      {
        id: 'top10-q6',
        order: 6,
        title: 'Anti-join: ordered but never completed',
        title_tr: 'Anti-join: sipariş verdi ama hiç tamamlamadı',
        description: 'Find all customers who have **placed at least one order** but have **no completed orders** (status = \'completed\'). Return the customer name and their total number of orders. This tests the anti-join pattern — one of the most important SQL patterns for funnel analysis.',
        description_tr: '**En az bir sipariş vermiş** ama **hiç tamamlanmış siparişi olmayan** (status = \'completed\') tüm müşterileri bul. Müşteri adını ve toplam sipariş sayısını döndür. Bu, anti-join kalıbını sınar — funnel analizi için en önemli SQL kalıplarından biridir.',
        timeLimit: 9 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'ecommerce',
        solution: "SELECT c.name, COUNT(o.order_id) AS total_orders FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE c.customer_id NOT IN (SELECT DISTINCT customer_id FROM orders WHERE status = 'completed') GROUP BY c.customer_id, c.name ORDER BY total_orders DESC",
        hints: [
          "Status values are lowercase in the data: use 'completed', 'pending', 'cancelled'",
          'The subquery finds every customer_id that has at least one completed order',
          'NOT IN on that subquery keeps only customers who never appear in completed orders',
          "Alternative approach: LEFT JOIN orders completed_orders ON c.customer_id = completed_orders.customer_id AND completed_orders.status = 'completed' WHERE completed_orders.customer_id IS NULL"
        ],
        hints_tr: [
          "Veride status değerleri küçük harftir: 'completed', 'pending', 'cancelled' kullan",
          'Subquery, en az bir tamamlanmış siparişi olan her customer_id\'yi bulur',
          'O subquery üzerine NOT IN, completed siparişlerde hiç görünmeyen müşterileri tutar',
          "Alternatif yaklaşım: LEFT JOIN orders completed_orders ON c.customer_id = completed_orders.customer_id AND completed_orders.status = 'completed' WHERE completed_orders.customer_id IS NULL"
        ],
        concepts: ['Anti-join', 'NOT IN', 'Subquery', 'JOIN', 'Funnel Analysis']
      },
      {
        id: 'top10-q7',
        order: 7,
        title: 'Consecutive days with orders (streak detection)',
        title_tr: 'Ardışık sipariş günleri (seri tespiti)',
        description: 'Find all customers who placed orders on **at least 3 consecutive days**. Return the customer name, the start date of their streak, and the streak length. This is the classic "gaps and islands" pattern.',
        description_tr: '**En az 3 ardışık günde** sipariş veren tüm müşterileri bul. Müşteri adını, serinin başlangıç tarihini ve seri uzunluğunu döndür. Bu klasik "gaps and islands" kalıbıdır.',
        timeLimit: 14 * 60,
        difficulty: 'Hard',
        points: 10,
        dataset: 'ecommerce',
        solution: "WITH daily AS (SELECT customer_id, DATE(order_date) AS day, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY DATE(order_date)) AS rn FROM orders GROUP BY customer_id, DATE(order_date)), grouped AS (SELECT customer_id, day, DATE(day, '-' || rn || ' days') AS grp FROM daily) SELECT c.name, MIN(g.day) AS streak_start, COUNT(*) AS streak_length FROM grouped g JOIN customers c ON g.customer_id = c.customer_id GROUP BY g.customer_id, g.grp HAVING COUNT(*) >= 3 ORDER BY streak_length DESC",
        hints: [
          'GROUP BY customer_id and date first to get one row per day',
          'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY day) gives a sequential rank',
          'Subtract the row number from the date — consecutive days produce the same result',
          'GROUP BY that result and count rows >= 3'
        ],
        hints_tr: [
          'Önce gün başına tek satır almak için customer_id ve date\'e göre GROUP BY yap',
          'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY day) sıralı bir rank verir',
          'Tarihten satır numarasını çıkar — ardışık günler aynı sonucu üretir',
          'O sonuca göre GROUP BY yap ve >= 3 satır olanları say'
        ],
        concepts: ['Gaps and Islands', 'ROW_NUMBER', 'Date Arithmetic', 'CTE', 'Self-Join Pattern']
      },
      {
        id: 'top10-q8',
        order: 8,
        title: 'Click-through rate (conditional aggregation)',
        title_tr: 'Click-through rate (koşullu aggregation)',
        description: 'From the orders table, calculate the **conversion rate by product category**: the percentage of orders with status = \'Completed\' out of all orders, per category. Show category, total_orders, completed_orders, and conversion_rate rounded to 1 decimal place.',
        description_tr: 'orders tablosundan **kategoriye göre conversion rate** hesapla: kategori başına tüm siparişler içinden status = \'Completed\' olan siparişlerin yüzdesi. category, total_orders, completed_orders ve 1 ondalık basamağa yuvarlanmış conversion_rate göster.',
        timeLimit: 8 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'ecommerce',
        solution: "SELECT category, COUNT(*) AS total_orders, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_orders, ROUND(100.0 * SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) / COUNT(*), 1) AS conversion_rate FROM orders GROUP BY category ORDER BY conversion_rate DESC",
        hints: [
          'SUM(CASE WHEN status = \'Completed\' THEN 1 ELSE 0 END) counts completed rows',
          'Divide by COUNT(*) for the rate — multiply by 100.0 to avoid integer division',
          'ROUND(..., 1) gives one decimal place'
        ],
        hints_tr: [
          'SUM(CASE WHEN status = \'Completed\' THEN 1 ELSE 0 END) tamamlanmış satırları sayar',
          'Oran için COUNT(*)\'a böl — tam sayı bölmesinden kaçınmak için 100.0 ile çarp',
          'ROUND(..., 1) tek ondalık basamak verir'
        ],
        concepts: ['CASE WHEN', 'Conditional Aggregation', 'SUM', 'GROUP BY', 'Conversion Rate']
      },
      {
        id: 'top10-q9',
        order: 9,
        title: 'Median salary (without MEDIAN function)',
        title_tr: 'Medyan maaş (MEDIAN fonksiyonu olmadan)',
        description: 'Calculate the **median salary** across all employees. SQLite has no MEDIAN() function, so derive it manually. Return a single value labelled median_salary. This is a Google favourite and tests whether you understand window frame arithmetic.',
        description_tr: 'Tüm çalışanlar üzerinden **medyan maaşı** hesapla. SQLite\'da MEDIAN() fonksiyonu yok, bu yüzden manuel olarak türet. median_salary etiketli tek bir değer döndür. Bu Google\'ın favori sorularındandır ve window frame aritmetiğini anlayıp anlamadığını sınar.',
        timeLimit: 12 * 60,
        difficulty: 'Hard',
        points: 10,
        dataset: 'employees',
        solution: "WITH ranked AS (SELECT salary, ROW_NUMBER() OVER (ORDER BY salary) AS rn, COUNT(*) OVER () AS total FROM employees) SELECT ROUND(AVG(salary), 2) AS median_salary FROM ranked WHERE rn IN (CAST((total + 1) / 2 AS INT), CAST((total + 2) / 2 AS INT))",
        hints: [
          'ROW_NUMBER() OVER (ORDER BY salary) ranks each salary',
          'COUNT(*) OVER () gives total rows in every row',
          'For odd N: median is at position (N+1)/2',
          'For even N: median is average of positions N/2 and N/2+1',
          'Use IN (..., ...) to handle both odd and even cases'
        ],
        hints_tr: [
          'ROW_NUMBER() OVER (ORDER BY salary) her maaşı sıralar',
          'COUNT(*) OVER () her satırda toplam satır sayısını verir',
          'Tek N için: medyan (N+1)/2 konumundadır',
          'Çift N için: medyan N/2 ve N/2+1 konumlarının ortalamasıdır',
          'Hem tek hem çift durumları yönetmek için IN (..., ...) kullan'
        ],
        concepts: ['ROW_NUMBER', 'COUNT() OVER', 'Median', 'Window Functions', 'AVG']
      },
      {
        id: 'top10-q10',
        order: 10,
        title: 'Customer cohort retention (Day-1)',
        title_tr: 'Müşteri kohort retention (Day-1)',
        description: 'For each customer\'s **first order month** (their cohort), find how many customers placed another order **at least 30 days later**. Show the cohort month, total customers in that cohort, retained customers, and retention rate as a percentage. This is Meta\'s most famous interview question pattern.',
        description_tr: 'Her müşterinin **ilk sipariş ayı** (kohortu) için, **en az 30 gün sonra** başka bir sipariş veren kaç müşteri olduğunu bul. Kohort ayını, o kohorttaki toplam müşteri sayısını, retained müşterileri ve yüzde olarak retention rate\'i göster. Bu, Meta\'nın en ünlü mülakat soru kalıbıdır.',
        timeLimit: 14 * 60,
        difficulty: 'Hard',
        points: 10,
        dataset: 'ecommerce',
        solution: "WITH first_orders AS (SELECT customer_id, MIN(DATE(order_date)) AS first_date, strftime('%Y-%m', MIN(order_date)) AS cohort FROM orders GROUP BY customer_id), retained AS (SELECT f.customer_id, f.cohort FROM first_orders f JOIN orders o ON f.customer_id = o.customer_id WHERE DATE(o.order_date) >= DATE(f.first_date, '+30 days')) SELECT f.cohort, COUNT(DISTINCT f.customer_id) AS cohort_size, COUNT(DISTINCT r.customer_id) AS retained, ROUND(100.0 * COUNT(DISTINCT r.customer_id) / COUNT(DISTINCT f.customer_id), 1) AS retention_rate FROM first_orders f LEFT JOIN retained r ON f.customer_id = r.customer_id GROUP BY f.cohort ORDER BY f.cohort",
        hints: [
          'Step 1: find each customer\'s first order date (their cohort entry)',
          'Step 2: find customers who ordered again 30+ days after their first order',
          'Step 3: LEFT JOIN so customers with no return still appear (as 0)',
          'Use COUNT(DISTINCT) to avoid double-counting'
        ],
        hints_tr: [
          '1. Adım: her müşterinin ilk sipariş tarihini bul (kohort girişi)',
          '2. Adım: ilk siparişlerinden 30+ gün sonra tekrar sipariş veren müşterileri bul',
          '3. Adım: LEFT JOIN kullan ki dönüşü olmayan müşteriler de (0 olarak) görünsün',
          'Çift sayımdan kaçınmak için COUNT(DISTINCT) kullan'
        ],
        concepts: ['CTE', 'Cohort Analysis', 'Retention', 'LEFT JOIN', 'Date Arithmetic', 'COUNT DISTINCT']
      }
    ],
    passingScore: 60
  },

  // ============ CAPITAL ONE — CODESIGNAL-STYLE (PRO) ============
  // Both halves of the candidate-reported Capital One data-analyst screen
  // (CodeSignal, ~70 min over CSV-style tables: mostly multiple choice plus
  // written SQL). Runs on the synthetic card-transactions dataset
  // `finans_fraud` (accounts / merchants / transactions / chargebacks).
  // Not affiliated with Capital One.
  //
  // Shape (2026-12-12, founder's go): 6 MCQ on one table (18 min) → 1 written
  // SQL task (20 min) → 8 MCQ over the four tables (32 min) = 70 min, 15
  // questions — the order CodeSignal describes for its
  // Data Analytics Assessment (docs/reads/companies/capital-one.md: vendor
  // V4/V5, one Capital One report P3). The vendor's expected times are
  // 10–15 / 15–25 / 25–30 min. Before 12-12: 12 MCQ (48 min) then 2 written
  // SQL (22 min), 14 questions (2026-09-19; was 8 + 6 — the four hard written
  // questions moved to capital-one-live-sql, a 60-minute practice round).
  // The MCQ half shipped 2026-09-07; before that the product had only the SQL
  // half, i.e. the smaller half of the screen people were actually sitting.
  //
  // EVERY MCQ's correct option is computed from the data, never asserted by
  // hand: each question carries `verify.sql`, each option a machine-comparable
  // `value`, and the validator proves exactly one option matches what the
  // dataset returns. Re-run it after ANY edit to this interview or to
  // src/data/finans-fraud-data.js:
  //   node scripts/validate-capital-one-mock.mjs
  {
    id: 'capital-one-codesignal',
    // Built from dated, readable sources (docs/reads/). Lists under Company mocks.
    sourced: true,
    title: 'Capital One Data Analyst — CodeSignal-Style Mock',
    company: 'Capital One',
    role: 'Data Analyst',
    difficulty: 'Medium',
    totalTime: 70 * 60, // 70 minutes — the candidate-reported assessment length
    // A sitting saved before this date (no saved question id) does not resume
    // into the new order — src/utils/case-round.js, canResumeProgress.
    questionsRevisedAt: '2026-12-12',
    questionsCount: 15, // 6 multiple choice (18 min) → 1 written SQL (20 min) → 8 multiple choice (32 min) — 2026-12-12, the reported order
    isFree: false,
    description: 'The data analyst screen candidates report for Capital One is a ~70-minute CodeSignal assessment over CSV-style tables. CodeSignal describes its Data Analytics Assessment as 15 items in three parts — 6 quiz questions on one table, then 1 SQL task, then 8 quiz questions over several tables — and one Capital One candidate reports that order. This mock follows it: 6 multiple-choice questions on the transactions table in 18 minutes, 1 written SQL task in 20, then 8 multiple-choice questions over all four tables in 32, the last one a confidence interval. It runs on a synthetic card-transactions dataset (accounts, merchants, transactions, chargebacks), and the questions are ours. Candidate-reported format; not affiliated with or endorsed by Capital One.',
    title_tr: 'Capital One Data Analyst — CodeSignal Tarzı Mock',
    description_tr: 'Adayların Capital One data analyst eleme sınavı için aktardığı format: CSV tarzı tablolar üzerinde ~70 dakikalık bir CodeSignal değerlendirmesi. CodeSignal kendi Data Analytics Assessment\'ını üç bölümde 15 madde olarak tanımlar — tek bir tablo üzerinde 6 test sorusu, ardından 1 SQL görevi, ardından birden fazla tablo üzerinde 8 test sorusu — ve bir Capital One adayı aynı sırayı aktarır. Bu mock aynı sırayı izler: 18 dakikada transactions tablosu üzerinde 6 çoktan seçmeli soru, 20 dakikada 1 yazılı SQL görevi, ardından 32 dakikada dört tablonun tamamı üzerinde 8 çoktan seçmeli soru; sonuncusu bir güven aralığı. Sentetik bir kart işlemleri veri seti (accounts, merchants, transactions, chargebacks) üzerinde çalışır ve sorular bizimdir. Adayların aktardığı formattır; Capital One ile bağlantılı ya da onun onaylı değildir.',
    role_tr: 'Data Analyst',
    skills: ['Multiple Choice', 'JOINs', 'GROUP BY', 'CASE WHEN', 'CTEs', 'Window Functions', 'Date Functions', 'NULL Handling', 'Statistics'],
    questions: [
      // ---- Part 1: 6 multiple choice on ONE table, `transactions` (3 min
      // each, 18 min). 2026-12-12 (founder's go): the mock follows the order
      // candidates report and CodeSignal describes for its Data Analytics
      // Assessment — 6 quiz items on one table, then 1 SQL task, then 8 quiz
      // items over several tables (docs/reads/companies/capital-one.md, V4/V5
      // and P3). Until 12-12 it was 12 multiple choice, then 2 written SQL.
      // Every correct option below is COMPUTED from the finans_fraud data by
      // `verify.sql` and asserted by scripts/validate-capital-one-mock.mjs and
      // tests/capital-one-mock-order.test.js — never hand-written. Each
      // option carries a machine-comparable `value` so the check can prove
      // exactly one option matches the number the data actually produces.
      {
        id: 'c1-m4',
        order: 1,
        type: 'mcq',
        title: 'Count the first week of April',
        title_tr: 'Nisan\'ın ilk haftasını say',
        description: '**txn_at** is a full ISO timestamp such as `2026-04-07T18:22:41.006Z`. How many transactions fall on the **first seven calendar days of April 2026** — 2026-04-01 through 2026-04-07, both days included?',
        description_tr: '**txn_at** tam bir ISO zaman damgasıdır, örneğin `2026-04-07T18:22:41.006Z`. **Nisan 2026\'nın ilk yedi takvim gününe** — 2026-04-01 ile 2026-04-07 arası, iki gün de dahil — kaç işlem düşüyor?',
        timeLimit: 3 * 60,
        difficulty: 'Easy',
        points: 8,
        dataset: 'finans_fraud',
        options: [
          { id: 'm4a', text: '207', text_tr: '207', value: '207' },
          { id: 'm4b', text: '248', text_tr: '248', value: '248' },
          { id: 'm4c', text: '277', text_tr: '277', value: '277' },
          { id: 'm4d', text: '1,119', text_tr: '1.119', value: '1119' }
        ],
        correctOptionId: 'm4b',
        explanation: '248. The two near misses are the two ways to get the window boundary wrong: 207 stops at 2026-04-06 and loses the 41 transactions on the 7th, 277 runs through 2026-04-08 and gains 29 that do not belong. 1,119 is the whole of April. Because txn_at carries a time component, comparing the raw string against \'2026-04-07\' excludes that entire day — DATE(txn_at) BETWEEN \'2026-04-01\' AND \'2026-04-07\' is what makes the last day inclusive.',
        explanation_tr: '248. İki yakın seçenek, pencere sınırını yanlış almanın iki yolu: 207, 2026-04-06\'da durur ve 7\'sindeki 41 işlemi kaybeder; 277, 2026-04-08\'e kadar gider ve oraya ait olmayan 29 işlemi ekler. 1.119 ise Nisan\'ın tamamıdır. txn_at bir saat bileşeni taşıdığı için ham string\'i \'2026-04-07\' ile karşılaştırmak o günün tamamını dışarıda bırakır — son günü dahil eden ifade DATE(txn_at) BETWEEN \'2026-04-01\' AND \'2026-04-07\'.',
        hints: [
          'Seven days inclusive means the 1st and the 7th both count',
          'A timestamp string is greater than the bare date string of the same day — strip the time with DATE() before comparing'
        ],
        hints_tr: [
          'Yedi gün, iki uç dahil demek: hem 1\'i hem 7\'si sayılır',
          'Bir zaman damgası string\'i aynı günün çıplak tarih string\'inden büyüktür — karşılaştırmadan önce DATE() ile saati at'
        ],
        concepts: ['Date Filter', 'BETWEEN', 'DATE()', 'Inclusive Bounds', 'COUNT'],
        verify: {
          sql: "SELECT COUNT(*) AS txn_count FROM transactions WHERE DATE(txn_at) BETWEEN '2026-04-01' AND '2026-04-07'"
        }
      },
      {
        id: 'c1-m13',
        order: 2,
        type: 'mcq',
        title: 'The typical transaction',
        title_tr: 'Tipik işlem',
        description: 'Risk wants the **median** transaction amount: the middle value when all **2,165** amounts are sorted from smallest to largest. What is it?',
        description_tr: 'Risk ekibi **medyan** işlem tutarını istiyor: **2.165** tutarın tamamı küçükten büyüğe sıralandığında ortadaki değer. Kaçtır?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_fraud',
        options: [
          { id: 'm13a', text: '166.73', text_tr: '166,73', value: '166.73' },
          { id: 'm13b', text: '132.68', text_tr: '132,68', value: '132.68' },
          { id: 'm13c', text: '132.82', text_tr: '132,82', value: '132.82' },
          { id: 'm13d', text: '132.18', text_tr: '132,18', value: '132.18' }
        ],
        correctOptionId: 'm13c',
        explanation: '132.82. With 2,165 amounts the median is the 1,083rd in sorted order: 1,082 below it, 1,082 above. SQLite has no MEDIAN function, so number the sorted rows and keep rn = (n + 1) / 2, or take LIMIT 1 OFFSET n / 2. 132.68 is row 1,082: ROW_NUMBER counts from 1, so rn = n / 2 stops one row short. 132.18 is the median of the 2,081 distinct amounts — deduplicating first drops the 84 repeated amounts the question counts. 166.73 is the mean, pulled up by a long tail of large tickets (the largest is 9,425.39); that pull is why a "typical transaction" question asks for the median.',
        explanation_tr: '132,82. 2.165 tutarda medyan, sıralı listede 1.083. sıradakidir: altında 1.082, üstünde 1.082 tutar var. SQLite\'ta MEDIAN fonksiyonu yok; sıralı satırları numaralandırıp rn = (n + 1) / 2 olanı tut ya da LIMIT 1 OFFSET n / 2 al. 132,68 1.082. satır: ROW_NUMBER 1\'den saymaya başlar, dolayısıyla rn = n / 2 bir satır erken durur. 132,18 ise 2.081 farklı tutarın medyanı — önce tekilleştirmek, sorunun saydığı 84 tekrarlanan tutarı atar. 166,73 ortalamadır; uzun bir büyük işlem kuyruğu onu yukarı çeker (en büyüğü 9.425,39). "Tipik işlem" sorusunun medyanı istemesinin sebebi bu çekiştir.',
        hints: [
          'The median is a position in the sorted list, not a formula over the values',
          'With an odd count n and rows numbered from 1, the middle row is number (n + 1) / 2'
        ],
        hints_tr: [
          'Medyan sıralı listede bir konumdur, değerler üzerinde bir formül değil',
          'Satır sayısı n tek ve satırlar 1\'den numaralanıyorsa ortadaki satır (n + 1) / 2 numaralıdır'
        ],
        concepts: ['Median', 'ROW_NUMBER', 'ORDER BY', 'Distribution'],
        verify: {
          sql: "SELECT amount FROM (SELECT amount, ROW_NUMBER() OVER (ORDER BY amount) AS rn, COUNT(*) OVER () AS n FROM transactions) WHERE rn = (n + 1) / 2"
        }
      },
      {
        id: 'c1-m5',
        order: 3,
        type: 'mcq',
        title: 'Share of transactions over 200',
        title_tr: '200 üzerindeki işlemlerin payı',
        description: 'Across **all** transactions in the table, what percentage have **amount > 200**? Give the share **of transactions**, rounded to one decimal place.',
        description_tr: 'Tablodaki **tüm** işlemler içinde **amount > 200** olanların yüzdesi nedir? **İşlem sayısı** üzerinden payı, bir ondalık basamağa yuvarlanmış olarak ver.',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_fraud',
        options: [
          { id: 'm5a', text: '12.1%', text_tr: '%12,1', value: '12.1' },
          { id: 'm5b', text: '22.5%', text_tr: '%22,5', value: '22.5' },
          { id: 'm5c', text: '51.6%', text_tr: '%51,6', value: '51.6' },
          { id: 'm5d', text: '77.5%', text_tr: '%77,5', value: '77.5' }
        ],
        correctOptionId: 'm5b',
        explanation: '22.5% — 488 of the 2,165 transactions clear 200. 77.5% is its complement, the share at or below 200. 51.6% is the share of the *money*, not of the transactions: large tickets are a fifth of the rows but over half the volume, and mixing those two denominators is the most common way this question is failed. 12.1% is the share of transactions at high-risk-tier merchants, a different cut entirely.',
        explanation_tr: '%22,5 — 2.165 işlemin 488\'i 200\'ü aşıyor. %77,5 bunun tümleyeni, yani 200 ve altındakilerin payı. %51,6 ise işlemlerin değil *paranın* payı: büyük tutarlar satırların beşte biri ama hacmin yarısından fazlası ve bu iki paydayı karıştırmak bu sorunun en sık kaybedilme biçimi. %12,1 ise high-risk tier merchant\'lardaki işlemlerin payı, bambaşka bir kesit.',
        hints: [
          'The denominator is the transaction count, so this is COUNT-based, not SUM-based',
          '100.0 * matching_rows / all_rows — the .0 is what stops integer division returning 0'
        ],
        hints_tr: [
          'Payda işlem sayısı olduğu için bu SUM değil COUNT tabanlı bir hesap',
          '100.0 * eşleşen_satır / tüm_satırlar — tam sayı bölmesinin 0 döndürmesini engelleyen şey o .0'
        ],
        concepts: ['Percentage', 'Conditional Aggregation', 'CASE WHEN', 'Denominator'],
        verify: {
          sql: "SELECT ROUND(100.0 * SUM(CASE WHEN amount > 200 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct FROM transactions"
        }
      },
      {
        id: 'c1-m11',
        order: 4,
        type: 'mcq',
        title: 'The average of averages',
        title_tr: 'Ortalamaların ortalaması',
        description: 'Finance asks for **the average transaction amount**. The analyst answers with the query below. What does it return, and what is it?',
        description_tr: 'Finans ekibi **ortalama işlem tutarını** istiyor. Analist aşağıdaki sorguyla cevap veriyor. Sorgu ne döndürür ve bu ne demektir?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_fraud',
        codeSnippets: [
          {
            label: 'The analyst\'s query',
            label_tr: 'Analistin sorgusu',
            sql: "SELECT ROUND(AVG(merchant_avg), 2) AS avg_amount\nFROM (\n  SELECT merchant_id, AVG(amount) AS merchant_avg\n  FROM transactions\n  GROUP BY merchant_id\n);"
          }
        ],
        options: [
          { id: 'm11a', text: '166.73 — the same number as AVG(amount) over all transactions', text_tr: '166,73 — tüm işlemler üzerinde AVG(amount) ile aynı sayı', value: '166.73' },
          { id: 'm11b', text: '168.03 — the average of the 25 merchant averages, where a small merchant weighs as much as a large one', text_tr: '168,03 — 25 merchant ortalamasının ortalaması; küçük bir merchant büyük biri kadar ağırlık taşır', value: '168.03' },
          { id: 'm11c', text: '162.47 — the average of each account\'s average', text_tr: '162,47 — her hesabın ortalamasının ortalaması', value: '162.47' },
          { id: 'm11d', text: '180.23 — the average of the category averages', text_tr: '180,23 — kategori ortalamalarının ortalaması', value: '180.23' }
        ],
        correctOptionId: 'm11b',
        explanation: '168.03, and it is not the average transaction. Averaging the 25 merchant averages gives each merchant one vote, however many transactions it has, so a merchant with 20 large tickets counts as much as one with 100 small ones. The average transaction is AVG(amount) over the rows themselves: 166.73. 162.47 and 180.23 are the same mistake at other grains (account, category). The answer to "average X" is almost always one AVG over the rows, or SUM / COUNT — not an AVG of AVGs.',
        explanation_tr: '168,03, ve bu ortalama işlem değildir. 25 merchant ortalamasının ortalaması, işlem sayısı ne olursa olsun her merchant\'a bir oy verir; 20 büyük işlemli bir merchant 100 küçük işlemli biri kadar sayılır. Ortalama işlem, satırların kendisi üzerinde AVG(amount)\'tur: 166,73. 162,47 ve 180,23 aynı hatanın başka grain\'lerdeki hâli (hesap, kategori). "Ortalama X" sorusunun cevabı neredeyse her zaman satırlar üzerinde tek bir AVG ya da SUM / COUNT\'tur — AVG\'lerin AVG\'si değil.',
        hints: [
          'How many rows does the inner query return, and does each carry the same number of transactions?',
          'Compare with SUM(amount) / COUNT(*) over the whole table'
        ],
        hints_tr: [
          'İç sorgu kaç satır döndürür ve her satır aynı sayıda işlem taşır mı?',
          'Tüm tablo üzerinde SUM(amount) / COUNT(*) ile karşılaştır'
        ],
        concepts: ['AVG', 'Grain', 'Subquery', 'Weighted Average'],
        verify: {
          sql: "SELECT ROUND(AVG(merchant_avg), 2) AS avg_amount FROM (SELECT merchant_id, AVG(amount) AS merchant_avg FROM transactions GROUP BY merchant_id)"
        }
      },
      {
        id: 'c1-m8',
        order: 5,
        type: 'mcq',
        title: 'Which query counts April correctly?',
        title_tr: 'Nisan\'ı hangi sorgu doğru sayıyor?',
        description: 'Two analysts count April 2026 transactions. **txn_at** is stored as a full ISO string, e.g. `2026-04-30T11:21:24.844Z`. April 2026 genuinely contains **1,119** transactions. Which statement about the two queries is true?',
        description_tr: 'İki analist Nisan 2026 işlemlerini sayıyor. **txn_at** tam bir ISO string olarak saklanıyor, örneğin `2026-04-30T11:21:24.844Z`. Nisan 2026 gerçekte **1.119** işlem içeriyor. İki sorguyla ilgili hangi ifade doğrudur?',
        timeLimit: 3 * 60,
        difficulty: 'Hard',
        points: 12,
        dataset: 'finans_fraud',
        codeSnippets: [
          {
            label: 'Query A',
            label_tr: 'Sorgu A',
            sql: "SELECT COUNT(*)\nFROM transactions\nWHERE txn_at BETWEEN '2026-04-01' AND '2026-04-30';"
          },
          {
            label: 'Query B',
            label_tr: 'Sorgu B',
            sql: "SELECT COUNT(*)\nFROM transactions\nWHERE strftime('%Y-%m', txn_at) = '2026-04';"
          }
        ],
        options: [
          { id: 'm8a', text: 'A returns 1,119 and B returns 1,084 — strftime drops rows', text_tr: 'A 1.119, B 1.084 döndürür — strftime satır düşürür', value: '1084|1119' },
          { id: 'm8b', text: 'B returns 1,119 and A returns 1,084 — A silently loses 2026-04-30', text_tr: 'B 1.119, A 1.084 döndürür — A sessizce 2026-04-30\'u kaybeder', value: '1119|1084' },
          { id: 'm8c', text: 'Both return 1,119 — BETWEEN on a date string and strftime are equivalent here', text_tr: 'İkisi de 1.119 döndürür — burada tarih string\'i üzerinde BETWEEN ile strftime eşdeğerdir', value: '1119|1119' },
          { id: 'm8d', text: 'Both return 1,084 — neither can see the last day of the month', text_tr: 'İkisi de 1.084 döndürür — ikisi de ayın son gününü göremez', value: '1084|1084' }
        ],
        correctOptionId: 'm8b',
        explanation: 'B is right at 1,119; A returns 1,084 and loses exactly the 35 transactions dated 2026-04-30. BETWEEN compares strings, and \'2026-04-30T11:21:24.844Z\' sorts AFTER the bare bound \'2026-04-30\', so every timestamped row on the upper bound day falls outside the range. The query throws no error and the number looks reasonable, which is what makes it dangerous. Either match the month with strftime, or push the upper bound to the start of the next month with a strict < (txn_at < \'2026-05-01\').',
        explanation_tr: 'Doğru olan B, 1.119; A ise 1.084 döndürür ve tam olarak 2026-04-30 tarihli 35 işlemi kaybeder. BETWEEN string karşılaştırır ve \'2026-04-30T11:21:24.844Z\', çıplak sınır olan \'2026-04-30\'dan SONRA sıralanır; dolayısıyla üst sınır günündeki saat bilgisi taşıyan her satır aralığın dışında kalır. Sorgu hata vermez ve sayı makul görünür — tehlikeli olmasının sebebi budur. Ya ayı strftime ile eşle ya da üst sınırı kesin < ile bir sonraki ayın başına taşı (txn_at < \'2026-05-01\').',
        hints: [
          'BETWEEN on TEXT is a string comparison, character by character — not a date comparison',
          'Ask what happens to a row whose txn_at is exactly on the upper bound day but at 11:21 in the morning'
        ],
        hints_tr: [
          'TEXT üzerinde BETWEEN karakter karakter bir string karşılaştırmasıdır — tarih karşılaştırması değil',
          'txn_at\'i tam olarak üst sınır gününde ama sabah 11:21\'de olan bir satıra ne olduğunu sor'
        ],
        concepts: ['Date Filter', 'BETWEEN', 'strftime', 'String Comparison', 'Off-by-one'],
        verify: {
          sql: "SELECT (SELECT COUNT(*) FROM transactions WHERE strftime('%Y-%m', txn_at) = '2026-04') AS b_count, (SELECT COUNT(*) FROM transactions WHERE txn_at BETWEEN '2026-04-01' AND '2026-04-30') AS a_count"
        }
      },
      {
        id: 'c1-m12',
        order: 6,
        type: 'mcq',
        title: 'Compared with the previous transaction',
        title_tr: 'Bir önceki işlemle karşılaştırma',
        description: 'For every account, compare each transaction with **that account\'s previous transaction** (ordered by **txn_at**). How many transactions are **more than double** the previous one? An account\'s first transaction has no previous one and does not count.',
        description_tr: 'Her hesap için her işlemi **o hesabın bir önceki işlemiyle** karşılaştır (**txn_at**\'e göre sıralı). Kaç işlem bir öncekinin **iki katından fazla**? Bir hesabın ilk işleminin öncesi yoktur ve sayılmaz.',
        timeLimit: 3 * 60,
        difficulty: 'Hard',
        points: 12,
        dataset: 'finans_fraud',
        options: [
          { id: 'm12a', text: '476', text_tr: '476', value: '476' },
          { id: 'm12b', text: '483', text_tr: '483', value: '483' },
          { id: 'm12c', text: '683', text_tr: '683', value: '683' },
          { id: 'm12d', text: '61', text_tr: '61', value: '61' }
        ],
        correctOptionId: 'm12b',
        explanation: '483. The previous transaction has to be the same account\'s: LAG(amount) OVER (PARTITION BY account_id ORDER BY txn_at). Without PARTITION BY the previous row is whatever transaction came just before in time, often another account\'s, and the count is 476. 683 treats a missing previous amount as 0, so every account\'s first transaction counts. 61 compares each transaction with its account\'s average instead of its previous one — a different question.',
        explanation_tr: '483. Bir önceki işlem aynı hesabın olmalı: LAG(amount) OVER (PARTITION BY account_id ORDER BY txn_at). PARTITION BY olmadan bir önceki satır zamanda hemen önce gelen işlemdir, çoğu zaman başka bir hesabın; sayı 476 olur. 683 eksik bir önceki tutarı 0 sayar, böylece her hesabın ilk işlemi sayılır. 61 her işlemi bir öncekiyle değil hesabının ortalamasıyla karşılaştırır — başka bir soru.',
        hints: [
          'The previous transaction of the same account is a window function with a partition',
          'What does LAG return for an account\'s first row, and does amount > 2 * NULL pass?'
        ],
        hints_tr: [
          'Aynı hesabın bir önceki işlemi, partition\'lı bir window fonksiyonudur',
          'LAG bir hesabın ilk satırı için ne döndürür ve amount > 2 * NULL geçer mi?'
        ],
        concepts: ['Window Functions', 'LAG', 'PARTITION BY', 'NULL Handling'],
        verify: {
          sql: "SELECT COUNT(*) AS n FROM (SELECT amount, LAG(amount) OVER (PARTITION BY account_id ORDER BY txn_at) AS prev FROM transactions) WHERE amount > 2 * prev"
        }
      },
      // ---- Part 2: the one SQL task (20 min). 2026-12-12: c1-q2 stays — a
      // join and aggregates at the right grain, the vendor's "10–20 lines" with
      // joins. c1-q1 (daily April volume, one table) left the mock: its skill
      // is challenge 289 in the Capital One set and questions 1 and 5 here.
      // No `explainApproach` here, on purpose (2026-09-29): every dated source
      // this mock is built from (candidate reports on Blind 2021–2025, prep
      // guides 2025–2026 — src/capital-one-sql-interview.html, `Sources`)
      // describes a timed CodeSignal assessment with nobody to talk to. The
      // "Explain your approach" box would train the wrong format; it lives in
      // capital-one-live-sql, the round after this one.
      {
        id: 'c1-q2',
        order: 7,
        title: 'Spend by merchant category — at the right grain',
        title_tr: 'Merchant kategorisine göre harcama — doğru grain',
        description: 'Summarise all transactions by **merchant category**. Join **transactions** to **merchants** on **merchant_id** and show **category**, **merchant_count** (number of *distinct* merchants in that category that received at least one transaction), **txn_count** (number of transactions), **total_amount** (sum of **amount**, rounded to 2 decimal places), and **avg_amount** (average **amount**, rounded to 2 decimal places). One row per category. Sort by **total_amount** descending, then **category** ascending.',
        description_tr: 'Tüm işlemleri **merchant category** bazında özetle. **transactions** tablosunu **merchant_id** üzerinden **merchants** ile join et; **category**, **merchant_count** (o kategoride en az bir işlem alan *farklı* merchant sayısı), **txn_count** (işlem sayısı), **total_amount** (**amount** toplamı, 2 ondalık basamağa yuvarlı) ve **avg_amount** (ortalama **amount**, 2 ondalık basamağa yuvarlı) kolonlarını göster. Her kategori için tek satır. **total_amount** azalan, sonra **category** artan sırada sırala.',
        timeLimit: 20 * 60,
        difficulty: 'Medium',
        points: 30, // 2026-12-12: the one SQL task keeps about the share the two had (30 / 176 = 17%; 25 / 149 = 17% before)
        dataset: 'finans_fraud',
        solution: "SELECT m.category, COUNT(DISTINCT m.merchant_id) AS merchant_count, COUNT(t.txn_id) AS txn_count, ROUND(SUM(t.amount), 2) AS total_amount, ROUND(AVG(t.amount), 2) AS avg_amount FROM transactions t JOIN merchants m ON m.merchant_id = t.merchant_id GROUP BY m.category ORDER BY total_amount DESC, m.category ASC",
        hints: [
          'The rows are transactions, so COUNT(*) counts transactions — merchant_count needs COUNT(DISTINCT m.merchant_id)',
          'GROUP BY m.category only; every other column must be an aggregate'
        ],
        hints_tr: [
          "Satırlar işlem satırları, yani COUNT(*) işlemleri sayar — merchant_count için COUNT(DISTINCT m.merchant_id) gerekir",
          'Sadece m.category ile GROUP BY yap; diğer her kolon bir aggregate olmalı'
        ],
        concepts: ['INNER JOIN', 'GROUP BY', 'COUNT DISTINCT', 'AVG', 'Grain']
      },
      // ---- Part 3: 8 multiple choice over the four tables — joins, NULLs,
      // and one statistics item last (4 min each, 32 min). The vendor's part 3
      // includes basic statistical inference; one Capital One report's last
      // items were confidence intervals (dossier P3).
      {
        id: 'c1-m1',
        order: 8,
        type: 'mcq',
        title: 'Read the grouped aggregate',
        title_tr: 'Gruplanmış aggregate\'i oku',
        description: 'Operations ran the query below over the whole card dataset. Read the **first row** of its output: which **category** is on top, and what is its **avg_amount**?',
        description_tr: 'Operasyon ekibi aşağıdaki sorguyu tüm kart veri seti üzerinde çalıştırdı. Çıktının **ilk satırını** oku: en üstteki **category** hangisi ve **avg_amount** değeri kaç?',
        timeLimit: 4 * 60,
        difficulty: 'Easy',
        points: 8,
        dataset: 'finans_fraud',
        codeSnippets: [
          {
            label: 'The query Operations ran',
            label_tr: 'Operasyon ekibinin çalıştırdığı sorgu',
            sql: "SELECT m.category,\n       COUNT(*) AS txn_count,\n       ROUND(AVG(t.amount), 2) AS avg_amount\nFROM transactions t\nJOIN merchants m ON m.merchant_id = t.merchant_id\nGROUP BY m.category\nORDER BY avg_amount DESC;"
          }
        ],
        options: [
          { id: 'm1a', text: 'Clothing — avg_amount 153.36', text_tr: 'Clothing — avg_amount 153.36', value: 'Clothing|153.36' },
          { id: 'm1b', text: 'Electronics — avg_amount 399.02', text_tr: 'Electronics — avg_amount 399.02', value: 'Electronics|399.02' },
          { id: 'm1c', text: 'Pharmacy — avg_amount 237.49', text_tr: 'Pharmacy — avg_amount 237.49', value: 'Pharmacy|237.49' },
          { id: 'm1d', text: 'Electronics — avg_amount 33,517.90', text_tr: 'Electronics — avg_amount 33.517,90', value: 'Electronics|33517.9' }
        ],
        correctOptionId: 'm1b',
        explanation: 'Electronics, at 399.02. Clothing has by far the most transactions (447 against 84), which is why it looks like the obvious top row — but the query sorts by avg_amount, not by txn_count, and Clothing averages only 153.36. Pharmacy at 237.49 is the second row, not the first. 33,517.90 is Electronics\' SUM(amount): the right category read off the wrong column.',
        explanation_tr: 'Electronics, 399.02 ile. Clothing açık ara en çok işleme sahip (84\'e karşı 447), bu yüzden ilk satır oymuş gibi görünür — ama sorgu txn_count\'a değil avg_amount\'a göre sıralıyor ve Clothing ortalaması yalnızca 153.36. 237.49 ile Pharmacy ikinci satır, birinci değil. 33.517,90 ise Electronics\'in SUM(amount) değeri: doğru kategori, yanlış kolondan okunmuş.',
        hints: [
          'ORDER BY avg_amount DESC sorts by the average ticket size, not by how many transactions the category has',
          'AVG and SUM answer different questions — check which one the SELECT actually computes'
        ],
        hints_tr: [
          'ORDER BY avg_amount DESC ortalama işlem tutarına göre sıralar, kategorideki işlem sayısına göre değil',
          'AVG ve SUM farklı sorulara cevap verir — SELECT\'in gerçekte hangisini hesapladığına bak'
        ],
        concepts: ['GROUP BY', 'AVG', 'Reading Aggregates', 'ORDER BY'],
        verify: {
          sql: "SELECT m.category, ROUND(AVG(t.amount), 2) AS avg_amount FROM transactions t JOIN merchants m ON m.merchant_id = t.merchant_id GROUP BY m.category ORDER BY avg_amount DESC LIMIT 1"
        }
      },
      {
        id: 'c1-m3',
        order: 9,
        type: 'mcq',
        title: 'Pick the right grain',
        title_tr: 'Doğru grain\'i seç',
        description: 'How many **distinct accounts** made at least one transaction at an **Electronics**-category merchant? Transactions, accounts and merchants are three different grains inside that join — read the one the question asks for.',
        description_tr: 'En az bir kez **Electronics** kategorisindeki bir merchant\'ta işlem yapan kaç **farklı hesap** var? Bu join içinde transactions, accounts ve merchants üç ayrı grain — sorunun istediğini oku.',
        timeLimit: 4 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_fraud',
        options: [
          { id: 'm3a', text: '84', text_tr: '84', value: '84' },
          { id: 'm3b', text: '66', text_tr: '66', value: '66' },
          { id: 'm3c', text: '200', text_tr: '200', value: '200' },
          { id: 'm3d', text: '1', text_tr: '1', value: '1' }
        ],
        correctOptionId: 'm3b',
        explanation: '66. There are 84 Electronics transactions, but they belong to only 66 distinct accounts — several accounts shopped there more than once, so COUNT(*) over-counts by 18. 200 is every account in the table (all of them transacted somewhere, just not all at Electronics), and 1 is the number of Electronics merchants. Three plausible numbers, three different grains: COUNT(DISTINCT t.account_id) is the only one that answers the question asked.',
        explanation_tr: '66. 84 adet Electronics işlemi var ama bunlar yalnızca 66 farklı hesaba ait — bazı hesaplar orada birden fazla alışveriş yapmış, dolayısıyla COUNT(*) 18 fazla sayıyor. 200 tablodaki tüm hesaplar (hepsi bir yerlerde işlem yapmış, ama hepsi Electronics\'te değil), 1 ise Electronics merchant sayısı. Üç makul sayı, üç farklı grain: sorulan soruya cevap veren tek ifade COUNT(DISTINCT t.account_id).',
        hints: [
          'COUNT(*) counts join output rows — one per transaction, not one per account',
          'An account that bought electronics twice must still be counted once'
        ],
        hints_tr: [
          'COUNT(*) join çıktısındaki satırları sayar — hesap başına değil, işlem başına bir tane',
          'İki kez elektronik alan bir hesap yine de bir kez sayılmalı'
        ],
        concepts: ['COUNT DISTINCT', 'Grain', 'INNER JOIN', 'Duplicates'],
        verify: {
          sql: "SELECT COUNT(DISTINCT t.account_id) AS distinct_accounts FROM transactions t JOIN merchants m ON m.merchant_id = t.merchant_id WHERE m.category = 'Electronics'"
        }
      },
      {
        id: 'c1-m2',
        order: 10,
        type: 'mcq',
        title: 'What the fan-out join reports',
        title_tr: 'Fan-out join ne rapor eder',
        description: 'Account **156** is flagged. It has **11** transactions totalling **7,190.81**, and **5** chargebacks. An analyst wants that account\'s total spend and writes the query below — joining **chargebacks** on **account_id** instead of on **txn_id**. What **total_spend** does the query report?',
        description_tr: 'Hesap **156** flagged durumda. Toplamı **7.190,81** olan **11** işlemi ve **5** chargeback\'i var. Bir analist bu hesabın toplam harcamasını istiyor ve aşağıdaki sorguyu yazıyor — **chargebacks** tablosunu **txn_id** yerine **account_id** üzerinden join ederek. Sorgu hangi **total_spend** değerini rapor eder?',
        timeLimit: 4 * 60,
        difficulty: 'Medium',
        points: 12,
        dataset: 'finans_fraud',
        codeSnippets: [
          {
            label: 'The analyst\'s query',
            label_tr: 'Analistin sorgusu',
            sql: "SELECT a.account_id,\n       ROUND(SUM(t.amount), 2) AS total_spend\nFROM accounts a\nJOIN transactions t ON t.account_id = a.account_id\nJOIN chargebacks cb ON cb.account_id = a.account_id\nWHERE a.account_id = 156\nGROUP BY a.account_id;"
          }
        ],
        options: [
          { id: 'm2a', text: '7,190.81 — the extra join adds no rows, so the total is unchanged', text_tr: '7.190,81 — fazladan join satır eklemez, toplam değişmez', value: '7190.81' },
          { id: 'm2b', text: '35,954.05 — each transaction repeats once for each of the 5 chargebacks', text_tr: '35.954,05 — her işlem 5 chargeback\'in her biri için birer kez tekrarlanır', value: '35954.05' },
          { id: 'm2c', text: '28,763.24 — each transaction repeats once for each of the other 4 chargebacks', text_tr: '28.763,24 — her işlem diğer 4 chargeback için birer kez tekrarlanır', value: '28763.24' },
          { id: 'm2d', text: '1,438.16 — the total is split across the 5 chargebacks', text_tr: '1.438,16 — toplam 5 chargeback\'e bölünür', value: '1438.16' }
        ],
        correctOptionId: 'm2b',
        explanation: 'The second join carries no txn_id condition, so every one of the 11 transactions is paired with every one of the 5 chargebacks: 55 rows where there should be 11, and SUM(amount) comes back at exactly 5 x 7,190.81 = 35,954.05. The join did not add money, it added rows — the classic fan-out. Note the multiplier is 5 (the number of chargebacks), not 4: joining on account_id matches ALL of them, not the "other" ones. Join chargebacks on cb.txn_id = t.txn_id and the account\'s true 7,190.81 comes back.',
        explanation_tr: 'İkinci join\'de txn_id koşulu yok, dolayısıyla 11 işlemin her biri 5 chargeback\'in her biriyle eşleşiyor: 11 olması gereken yerde 55 satır ve SUM(amount) tam olarak 5 x 7.190,81 = 35.954,05 dönüyor. Join para eklemedi, satır ekledi — klasik fan-out. Çarpanın 4 değil 5 olduğuna dikkat: account_id üzerinden join "diğer" chargeback\'lerle değil, hepsiyle eşleşir. chargebacks\'i cb.txn_id = t.txn_id üzerinden join edersen hesabın gerçek değeri olan 7.190,81 geri gelir.',
        hints: [
          'Count the rows the FROM clause produces before the SUM runs: 11 transactions x 5 chargebacks',
          'A join that duplicates rows duplicates every additive aggregate computed over them'
        ],
        hints_tr: [
          'SUM çalışmadan önce FROM clause\'unun ürettiği satırları say: 11 işlem x 5 chargeback',
          'Satırları çoğaltan bir join, o satırlar üzerinden hesaplanan her toplamsal aggregate\'i de çoğaltır'
        ],
        concepts: ['JOIN', 'Fan-out', 'SUM', 'Grain', 'Join Key'],
        verify: {
          sql: "SELECT ROUND(SUM(t.amount), 2) AS total_spend FROM accounts a JOIN transactions t ON t.account_id = a.account_id JOIN chargebacks cb ON cb.account_id = a.account_id WHERE a.account_id = 156 GROUP BY a.account_id"
        }
      },
      {
        id: 'c1-m6',
        order: 11,
        type: 'mcq',
        title: 'Rank 1 by total spend',
        title_tr: 'Toplam harcamada 1. sıra',
        description: 'Rank merchants by their **total transaction amount**, highest first. Which merchant takes **rank 1**, and what is that total?',
        description_tr: 'Merchant\'ları **toplam işlem tutarına** göre, en yüksekten başlayarak sırala. **1. sırayı** hangi merchant alır ve toplamı kaçtır?',
        timeLimit: 4 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_fraud',
        options: [
          { id: 'm6a', text: 'RideHail Inc — 13,369.64', text_tr: 'RideHail Inc — 13.369,64', value: 'RideHail Inc|13369.64' },
          { id: 'm6b', text: 'Petra Gas — 37,510.23', text_tr: 'Petra Gas — 37.510,23', value: 'Petra Gas|37510.23' },
          { id: 'm6c', text: 'BigBox Mart — 28,241.27', text_tr: 'BigBox Mart — 28.241,27', value: 'BigBox Mart|28241.27' },
          // 2026-09-19 (founder QA items 7, then round 3 item 5): the correct
          // total must not be the largest number offered, and no merchant
          // appears twice. This distractor is Quick Stop — really rank 2 at
          // 33,517.90 — summed through a join to chargebacks on account_id,
          // the fan-out from Q10, c1-m2 (38,548.55, computed from the data).
          { id: 'm6d', text: 'Quick Stop — 38,548.55', text_tr: 'Quick Stop — 38.548,55', value: 'Quick Stop|38548.55' }
        ],
        correctOptionId: 'm6b',
        explanation: 'Petra Gas, 37,510.23. RideHail Inc has the most transactions (101) but small ones, so it is rank 1 by count, not by total. BigBox Mart is rank 3. Quick Stop is really rank 2 at 33,517.90; 38,548.55 is its total after a join to chargebacks on account_id, where every transaction repeats once per chargeback on its account (the fan-out from question 10), which pushes it past the real leader. Read which measure the ranking is over, and check the join did not multiply the rows it sums.',
        explanation_tr: 'Petra Gas, 37.510,23. RideHail Inc en çok işleme sahip (101) ama tutarlar küçük; sayıda 1. sıra, toplamda değil. BigBox Mart 3. sıra. Quick Stop gerçekte 33.517,90 ile 2. sıra; 38.548,55 onun chargebacks tablosuna account_id üzerinden join edildikten sonraki toplamı: her işlem hesabındaki her chargeback için bir kez tekrarlanır (10. sorudaki fan-out) ve bu onu gerçek liderin önüne taşır. Sıralamanın hangi ölçüt üzerinden olduğunu oku ve join\'in topladığı satırları katlamadığını kontrol et.',
        hints: [
          'Total amount and transaction count rank merchants in different orders — the busiest merchant is not the biggest',
          'ROW_NUMBER() OVER (ORDER BY SUM(t.amount) DESC) over a per-merchant aggregate gives you the ranking'
        ],
        hints_tr: [
          'Toplam tutar ve işlem sayısı merchant\'ları farklı sıralar — en yoğun merchant en büyüğü değildir',
          'Merchant başına aggregate üzerinde ROW_NUMBER() OVER (ORDER BY SUM(t.amount) DESC) sana sıralamayı verir'
        ],
        concepts: ['Ranking', 'ROW_NUMBER', 'SUM', 'GROUP BY', 'ORDER BY'],
        verify: {
          sql: "SELECT m.name, ROUND(SUM(t.amount), 2) AS total_amount FROM transactions t JOIN merchants m ON m.merchant_id = t.merchant_id GROUP BY m.merchant_id, m.name ORDER BY total_amount DESC, m.merchant_id ASC LIMIT 1"
        }
      },
      {
        id: 'c1-m7',
        order: 12,
        type: 'mcq',
        title: 'COUNT over a nullable column',
        title_tr: 'NULL alabilen bir kolon üzerinde COUNT',
        description: 'The **chargebacks** table has **76** rows. Disputes that were still open when the data was extracted have a NULL **resolved_at**. What does the query below return?',
        description_tr: '**chargebacks** tablosunda **76** satır var. Veri çekildiğinde hâlâ açık olan itirazların **resolved_at** değeri NULL. Aşağıdaki sorgu ne döndürür?',
        timeLimit: 4 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_fraud',
        codeSnippets: [
          {
            label: 'The query',
            label_tr: 'Sorgu',
            sql: "SELECT COUNT(resolved_at)\nFROM chargebacks;"
          }
        ],
        options: [
          { id: 'm7a', text: '76 — COUNT always returns the number of rows in the table', text_tr: '76 — COUNT her zaman tablodaki satır sayısını döndürür', value: '76' },
          { id: 'm7b', text: '59 — COUNT of a column skips the rows where that column is NULL', text_tr: '59 — bir kolonun COUNT\'u o kolonun NULL olduğu satırları atlar', value: '59' },
          { id: 'm7c', text: '17 — COUNT of a column counts the NULLs in it', text_tr: '17 — bir kolonun COUNT\'u içindeki NULL\'ları sayar', value: '17' },
          { id: 'm7d', text: '0 — any NULL in the column makes the whole COUNT NULL, shown as 0', text_tr: '0 — kolondaki herhangi bir NULL tüm COUNT\'u NULL yapar, 0 olarak görünür', value: '0' }
        ],
        correctOptionId: 'm7b',
        explanation: '59. COUNT(expression) counts rows where the expression is NOT NULL, so the 17 still-open disputes are skipped: 76 - 17 = 59. Only COUNT(*) returns 76, because * is not an expression that can be NULL. This is the trap that quietly changes a denominator: write COUNT(resolved_at) where you meant COUNT(*) and every rate computed from it is 29% too high, with no error and no warning. To count the open ones deliberately, use SUM(CASE WHEN resolved_at IS NULL THEN 1 ELSE 0 END), or COUNT(*) - COUNT(resolved_at).',
        explanation_tr: '59. COUNT(ifade), ifadenin NULL OLMADIĞI satırları sayar; dolayısıyla hâlâ açık olan 17 itiraz atlanır: 76 - 17 = 59. 76\'yı yalnızca COUNT(*) döndürür, çünkü * NULL olabilecek bir ifade değildir. Bu, paydayı sessizce değiştiren tuzaktır: COUNT(*) demek isterken COUNT(resolved_at) yazarsan bundan hesaplanan her oran %29 yüksek çıkar, ne hata ne uyarı verir. Açık olanları bilerek saymak için SUM(CASE WHEN resolved_at IS NULL THEN 1 ELSE 0 END) ya da COUNT(*) - COUNT(resolved_at) kullan.',
        hints: [
          'COUNT(*) and COUNT(column) are not the same function call — one of them can skip rows',
          'NULL is not a value; an aggregate that walks a column has to decide what to do with it'
        ],
        hints_tr: [
          'COUNT(*) ile COUNT(kolon) aynı çağrı değildir — biri satır atlayabilir',
          'NULL bir değer değildir; bir kolonu dolaşan aggregate onunla ne yapacağına karar vermek zorundadır'
        ],
        concepts: ['NULL Handling', 'COUNT', 'COUNT(*) vs COUNT(col)', 'Denominator'],
        verify: {
          sql: "SELECT COUNT(resolved_at) AS resolved_count FROM chargebacks"
        }
      },
      {
        id: 'c1-m9',
        order: 13,
        type: 'mcq',
        title: 'NOT IN over a column with NULLs',
        title_tr: 'NULL içeren bir kolon üzerinde NOT IN',
        description: 'A chargeback can point to an earlier one through **related_chargeback_id**; most rows leave it NULL. An analyst wants the chargebacks that **no other chargeback points to**, and writes the query below. What does it return?',
        description_tr: 'Bir chargeback **related_chargeback_id** ile daha önceki birine işaret edebilir; çoğu satırda bu alan NULL. Bir analist **başka hiçbir chargeback\'in işaret etmediği** chargeback\'leri istiyor ve aşağıdaki sorguyu yazıyor. Sorgu ne döndürür?',
        timeLimit: 4 * 60,
        difficulty: 'Hard',
        points: 12,
        dataset: 'finans_fraud',
        codeSnippets: [
          {
            label: 'The analyst\'s query',
            label_tr: 'Analistin sorgusu',
            sql: "SELECT COUNT(*)\nFROM chargebacks\nWHERE chargeback_id NOT IN (\n  SELECT related_chargeback_id FROM chargebacks\n);"
          }
        ],
        options: [
          { id: 'm9a', text: '73 — every chargeback that no other one references', text_tr: '73 — başka hiçbirinin işaret etmediği her chargeback', value: '73' },
          { id: 'm9b', text: '0 — no row passes the filter', text_tr: '0 — hiçbir satır filtreden geçmez', value: '0' },
          { id: 'm9c', text: '76 — NOT IN skips the NULLs in the list, so nothing is excluded', text_tr: '76 — NOT IN listedeki NULL\'ları atlar, hiçbir şey dışlanmaz', value: '76' },
          { id: 'm9d', text: '4 — only the rows with a related_chargeback_id are counted', text_tr: '4 — yalnızca related_chargeback_id\'si olan satırlar sayılır', value: '4' }
        ],
        correctOptionId: 'm9b',
        explanation: '0. The subquery returns 76 values and 72 of them are NULL. "x NOT IN (…, NULL)" is never TRUE: for every chargeback the comparison with the NULL is UNKNOWN, so WHERE keeps no row — no error, just an empty answer. The count the analyst wanted is 73, and NOT EXISTS gives it (… WHERE NOT EXISTS (SELECT 1 FROM chargebacks r WHERE r.related_chargeback_id = c.chargeback_id)), as does NOT IN with WHERE related_chargeback_id IS NOT NULL inside the subquery.',
        explanation_tr: '0. Alt sorgu 76 değer döndürür ve 72\'si NULL. "x NOT IN (…, NULL)" hiçbir zaman TRUE olmaz: her chargeback için NULL ile karşılaştırma UNKNOWN olur, WHERE hiçbir satırı tutmaz — hata yok, sadece boş bir cevap. Analistin istediği sayı 73\'tür; NOT EXISTS onu verir (… WHERE NOT EXISTS (SELECT 1 FROM chargebacks r WHERE r.related_chargeback_id = c.chargeback_id)), alt sorguda WHERE related_chargeback_id IS NOT NULL olan NOT IN da verir.',
        hints: [
          'Look at the list NOT IN compares against: how many of its values are NULL?',
          'x NOT IN (a, b, NULL) means x <> a AND x <> b AND x <> NULL — and x <> NULL is never TRUE'
        ],
        hints_tr: [
          'NOT IN\'in karşılaştırdığı listeye bak: değerlerinden kaçı NULL?',
          'x NOT IN (a, b, NULL), x <> a AND x <> b AND x <> NULL demektir — ve x <> NULL hiçbir zaman TRUE olmaz'
        ],
        concepts: ['NOT IN', 'NULL Handling', 'Anti-join', 'NOT EXISTS'],
        verify: {
          sql: "SELECT COUNT(*) AS n FROM chargebacks WHERE chargeback_id NOT IN (SELECT related_chargeback_id FROM chargebacks)"
        }
      },
      {
        id: 'c1-m10',
        order: 14,
        type: 'mcq',
        title: 'A LEFT JOIN with a WHERE on the right table',
        title_tr: 'Sağ tablo üzerinde WHERE olan bir LEFT JOIN',
        description: 'There are **5** flagged accounts. Risk wants **one row per flagged account** with its number of **open** chargebacks, **0** where there are none. The analyst writes the query below. How many rows does it return?',
        description_tr: '**5** flagged hesap var. Risk ekibi **her flagged hesap için tek satır** ve o hesabın **open** chargeback sayısını istiyor, hiç yoksa **0**. Analist aşağıdaki sorguyu yazıyor. Sorgu kaç satır döndürür?',
        timeLimit: 4 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_fraud',
        codeSnippets: [
          {
            label: 'The analyst\'s query',
            label_tr: 'Analistin sorgusu',
            sql: "SELECT a.account_id,\n       COUNT(cb.chargeback_id) AS open_chargebacks\nFROM accounts a\nLEFT JOIN chargebacks cb ON cb.account_id = a.account_id\nWHERE a.status = 'flagged'\n  AND cb.status = 'open'\nGROUP BY a.account_id;"
          }
        ],
        options: [
          { id: 'm10a', text: '5 — one per flagged account; the LEFT JOIN keeps the ones without an open chargeback', text_tr: '5 — her flagged hesap için bir; LEFT JOIN open chargeback\'i olmayanları da tutar', value: '5' },
          { id: 'm10b', text: '3 — only the flagged accounts that have an open chargeback', text_tr: '3 — yalnızca open chargeback\'i olan flagged hesaplar', value: '3' },
          { id: 'm10c', text: '19 — one row per open chargeback', text_tr: '19 — her open chargeback için bir satır', value: '19' },
          { id: 'm10d', text: '200 — the LEFT JOIN keeps every account', text_tr: '200 — LEFT JOIN her hesabı tutar', value: '200' }
        ],
        correctOptionId: 'm10b',
        explanation: '3. The LEFT JOIN does keep all 5 flagged accounts, with NULLs in the chargeback columns where nothing matched — and then WHERE cb.status = \'open\' throws those NULL rows away, because NULL = \'open\' is not TRUE. A filter on the right table in WHERE turns a LEFT JOIN into an inner join. Two flagged accounts have no open chargeback and vanish instead of showing 0. Put the condition in the ON clause (LEFT JOIN chargebacks cb ON cb.account_id = a.account_id AND cb.status = \'open\') and all 5 come back.',
        explanation_tr: '3. LEFT JOIN 5 flagged hesabın hepsini tutar, eşleşme olmayan yerlerde chargeback kolonları NULL olur — sonra WHERE cb.status = \'open\' bu NULL satırları atar, çünkü NULL = \'open\' TRUE değildir. Sağ tablo üzerindeki bir filtre WHERE\'de olunca LEFT JOIN inner join\'e dönüşür. Open chargeback\'i olmayan iki flagged hesap 0 göstermek yerine kaybolur. Koşulu ON\'a taşı (LEFT JOIN chargebacks cb ON cb.account_id = a.account_id AND cb.status = \'open\') ve 5\'i de geri gelir.',
        hints: [
          'Picture the rows right after the LEFT JOIN: what is in cb.status for an account with no open chargeback?',
          'Does NULL = \'open\' pass a WHERE?'
        ],
        hints_tr: [
          'LEFT JOIN\'den hemen sonraki satırları düşün: open chargeback\'i olmayan bir hesap için cb.status\'ta ne var?',
          'NULL = \'open\' bir WHERE\'den geçer mi?'
        ],
        concepts: ['LEFT JOIN', 'WHERE vs ON', 'NULL Handling', 'GROUP BY'],
        verify: {
          sql: "SELECT COUNT(*) AS n FROM (SELECT a.account_id, COUNT(cb.chargeback_id) AS open_chargebacks FROM accounts a LEFT JOIN chargebacks cb ON cb.account_id = a.account_id WHERE a.status = 'flagged' AND cb.status = 'open' GROUP BY a.account_id)"
        }
      },
      {
        id: 'c1-m14',
        order: 15,
        type: 'mcq',
        title: 'A 95% confidence interval for the mean',
        title_tr: 'Ortalama için %95 güven aralığı',
        description: 'Risk wants a **95% confidence interval** for the **mean amount** of transactions at **high**-risk-tier merchants (**merchants.risk_tier = \'high\'**). Use the normal approximation — mean ± 1.96 × s / √n, where **s** is the sample standard deviation (divide by n − 1) — and round each end to two decimal places. Which interval is it?',
        description_tr: 'Risk ekibi **high** risk tier\'daki merchant\'larda (**merchants.risk_tier = \'high\'**) yapılan işlemlerin **ortalama tutarı** için **%95 güven aralığı** istiyor. Normal yaklaşımı kullan — ortalama ± 1,96 × s / √n; **s** örneklem standart sapması (n − 1\'e böl) — ve iki ucu da iki ondalık basamağa yuvarla. Aralık hangisi?',
        timeLimit: 4 * 60,
        difficulty: 'Hard',
        points: 12,
        dataset: 'finans_fraud',
        options: [
          { id: 'm14a', text: '146.69 to 186.77', text_tr: '146,69 ile 186,77 arası', value: '146.69|186.77' },
          { id: 'm14b', text: '177.62 to 425.33', text_tr: '177,62 ile 425,33 arası', value: '177.62|425.33' },
          { id: 'm14c', text: '197.53 to 405.42', text_tr: '197,53 ile 405,42 arası', value: '197.53|405.42' },
          { id: 'm14d', text: '-1,703.27 to 2,306.22', text_tr: '-1.703,27 ile 2.306,22 arası', value: '-1703.27|2306.22' }
        ],
        correctOptionId: 'm14b',
        explanation: '177.62 to 425.33. The 262 high-risk-tier transactions average 301.47 with a sample standard deviation of 1,022.83, so the standard error is 1,022.830 / √262 ≈ 63.191 and the interval is 301.475 ± 1.96 × 63.191 = 301.475 ± 123.854, which rounds to 177.62 and 425.33. 146.69 to 186.77 is the same interval over all 2,165 transactions: the filter to the high-risk tier was lost on the way through the join. 197.53 to 405.42 uses z = 1.645, a 90% interval. -1,703.27 to 2,306.22 leaves out the √n: it describes how single transactions spread, not how uncertain their mean is. The interval is wide because a few very large tickets (the largest is 8,754.25) inflate s — worth noticing before reading 301.47 as a typical amount.',
        explanation_tr: '177,62 ile 425,33 arası. High risk tier\'daki 262 işlemin ortalaması 301,47, örneklem standart sapması 1.022,83; standart hata 1.022,830 / √262 ≈ 63,191 ve aralık 301,475 ± 1,96 × 63,191 = 301,475 ± 123,854; yuvarlanınca 177,62 ve 425,33. 146,69 ile 186,77 aynı aralığın 2.165 işlemin tamamı üzerindeki hâli: join yolunda high risk tier filtresi kaybolmuş. 197,53 ile 405,42 z = 1,645 kullanır, yani %90 aralığı. -1.703,27 ile 2.306,22 √n\'i atlar: tek tek işlemlerin nasıl dağıldığını anlatır, ortalamalarının ne kadar belirsiz olduğunu değil. Aralığın geniş olmasının sebebi birkaç çok büyük işlemin (en büyüğü 8.754,25) s\'yi şişirmesi — 301,47\'yi tipik tutar diye okumadan önce fark edilmeye değer.',
        hints: [
          'Only the high-risk-tier transactions are in the sample: join merchants, filter, then compute n, the mean and s over what is left',
          'SQLite has no STDEV: the sample variance is SUM((amount - mean) * (amount - mean)) / (n - 1), and SQRT() gives s'
        ],
        hints_tr: [
          'Örneklemde yalnızca high risk tier işlemleri var: merchants\'ı join et, filtrele, sonra kalan üzerinde n\'i, ortalamayı ve s\'yi hesapla',
          'SQLite\'ta STDEV yok: örneklem varyansı SUM((amount - ortalama) * (amount - ortalama)) / (n - 1), SQRT() de s\'yi verir'
        ],
        concepts: ['Confidence Interval', 'Standard Deviation', 'INNER JOIN', 'Statistics'],
        verify: {
          sql: "WITH h AS (SELECT t.amount FROM transactions t JOIN merchants m ON m.merchant_id = t.merchant_id WHERE m.risk_tier = 'high'), s AS (SELECT COUNT(*) AS n, AVG(amount) AS mean FROM h), v AS (SELECT SUM((h.amount - s.mean) * (h.amount - s.mean)) / (s.n - 1) AS var FROM h CROSS JOIN s) SELECT ROUND(s.mean - 1.96 * sqrt(v.var / s.n), 2) AS lo, ROUND(s.mean + 1.96 * sqrt(v.var / s.n), 2) AS hi FROM s CROSS JOIN v"
        }
      },
    ],
    passingScore: 60
  },
  {
    id: 'capital-one-live-sql',
    // Built from dated, readable sources (docs/reads/). Lists under Company mocks.
    sourced: true,
    title: 'Capital One Data Analyst — Live SQL Round (practice)',
    // A live round is judged on how you explain as much as on the query
    // (founder QA 2026-09-19, round 4, item 5): every question gets an
    // "Explain your approach" box and a 2–3 sentence tutor read of it. The
    // flag is per question (`explainApproach: true`, src/utils/mock-approach.js)
    // since 2026-09-29, when the box reached every written question of a
    // live / talk-through mock (docs/plans/explain-approach-mocks-2026-09-21.md).
    company: 'Capital One',
    role: 'Data Analyst',
    difficulty: 'Hard',
    totalTime: 60 * 60,
    questionsCount: 4,
    isFree: false,
    description: 'What comes after the screen: an hour of written SQL on the same card-transactions dataset — a join that fans out, a pivot by risk tier, an average of an aggregate, and the largest row per group. Four questions, fifteen minutes each; say out loud what you are doing as you go. Practice for a live technical round; Capital One does not publish the format of its own, and this mock is not affiliated with or endorsed by Capital One.',
    title_tr: 'Capital One Data Analyst — Canlı SQL Turu (pratik)',
    description_tr: 'Elemeden sonra gelen: aynı kart işlemleri veri seti üzerinde bir saatlik yazılı SQL — fan-out yapan bir join, risk tier\'a göre bir pivot, bir aggregate\'in ortalaması ve grup başına en büyük satır. Dört soru, her biri on beş dakika; ne yaptığını yaparken sesli söyle. Canlı bir teknik tur için pratik; Capital One kendi formatını yayımlamaz ve bu mock Capital One ile bağlantılı ya da onun onaylı değildir.',
    role_tr: 'Data Analyst',
    skills: ['JOINs', 'Fan-out', 'CASE WHEN', 'CTEs', 'Window Functions'],
    questions: [
      {
        id: 'c1-q3',
        order: 1,
        explainApproach: true,
        title: 'Flagged accounts: spend and chargebacks',
        title_tr: 'Flagged hesaplar: harcama ve chargeback',
        // Founder QA 2026-09-19, item 8: a real screen does not warn you.
        // The warning shows in practice mode only (practiceTitle / practiceNote).
        practiceTitle: 'Flagged accounts: spend and chargebacks (fan-out trap)',
        practiceTitle_tr: 'Flagged hesaplar: harcama ve chargeback (fan-out tuzağı)',
        practiceNote: 'Careful: **chargebacks** carries both **account_id** and **txn_id** — joining it on the wrong key multiplies your spend.',
        practiceNote_tr: 'Dikkat: **chargebacks** tablosunda hem **account_id** hem **txn_id** var — yanlış anahtar üzerinden join yaparsan harcama katlanır.',
        description: 'Risk wants one row per **flagged** account (**accounts.status = \'flagged\'**). Show **account_id**, **country**, **txn_count** (number of transactions), **total_spend** (sum of transaction **amount**, rounded to 2 decimal places, **0** if the account has no transactions), and **chargeback_count** (number of chargebacks on that account\'s transactions, **0** if none). Accounts with no transactions must still appear. Sort by **chargeback_count** descending, then **total_spend** descending, then **account_id** ascending.',
        description_tr: 'Risk ekibi her **flagged** hesap (**accounts.status = \'flagged\'**) için tek satır istiyor. **account_id**, **country**, **txn_count** (işlem sayısı), **total_spend** (işlem **amount** toplamı, 2 ondalık basamağa yuvarlı, hesabın işlemi yoksa **0**) ve **chargeback_count** (o hesabın işlemlerine ait chargeback sayısı, yoksa **0**) kolonlarını göster. İşlemi olmayan hesaplar da görünmeli. **chargeback_count** azalan, sonra **total_spend** azalan, sonra **account_id** artan sırada sırala.',
        timeLimit: 15 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'finans_fraud',
        // 2026-09-19 (founder QA round 3, item 4): the reference used to join
        // transactions and chargebacks in one pass and COUNT / SUM over the
        // result — correct on this data only because no transaction has two
        // chargebacks. The question is about fan-out; the reference now
        // aggregates each side to one row per account first, so it stays
        // right when a transaction carries several. Identical rows on
        // finans_fraud (checked with EXCEPT both ways).
        solution: "SELECT a.account_id, a.country, COALESCE(t.txn_count, 0) AS txn_count, ROUND(COALESCE(t.total_spend, 0), 2) AS total_spend, COALESCE(c.chargeback_count, 0) AS chargeback_count FROM accounts a LEFT JOIN (SELECT account_id, COUNT(*) AS txn_count, SUM(amount) AS total_spend FROM transactions GROUP BY account_id) t ON t.account_id = a.account_id LEFT JOIN (SELECT tx.account_id, COUNT(*) AS chargeback_count FROM chargebacks cb JOIN transactions tx ON tx.txn_id = cb.txn_id GROUP BY tx.account_id) c ON c.account_id = a.account_id WHERE a.status = 'flagged' ORDER BY chargeback_count DESC, total_spend DESC, a.account_id ASC",
        hints: [
          'Join chargebacks to transactions on txn_id (one chargeback per transaction) — joining on account_id repeats every transaction once per chargeback and inflates SUM(amount)',
          'LEFT JOIN both tables so accounts with no transactions survive; COUNT(cb.chargeback_id) ignores the NULLs, and COALESCE(SUM(...), 0) turns an empty sum into 0'
        ],
        hints_tr: [
          "chargebacks'i transactions'a txn_id üzerinden join et (her işleme bir chargeback) — account_id üzerinden join her işlemi chargeback sayısı kadar tekrarlar ve SUM(amount)'ı şişirir",
          "İşlemi olmayan hesaplar kalsın diye iki tabloyu da LEFT JOIN et; COUNT(cb.chargeback_id) NULL'ları saymaz, COALESCE(SUM(...), 0) boş toplamı 0 yapar"
        ],
        concepts: ['LEFT JOIN', 'Fan-out', 'GROUP BY', 'COALESCE', 'COUNT']
      },
      {
        id: 'c1-q4',
        order: 2,
        explainApproach: true,
        title: 'Amount bands by merchant risk tier',
        title_tr: 'Merchant risk tier bazında tutar bantları',
        practiceNote: 'One way: conditional aggregation — one query, no UNION.',
        practiceNote_tr: 'Bir yol: koşullu aggregation — tek sorgu, UNION yok.',
        description: 'Bucket every transaction by size and pivot the counts per **merchant risk tier**. Join **transactions** to **merchants** and show **risk_tier**, **under_50** (transactions with **amount < 50**), **from_50_to_200** (**amount** from **50** to **200** inclusive), **over_200** (**amount > 200**), and **pct_over_200** (share of that tier\'s transactions over 200, as a percentage rounded to 1 decimal place). Sort by **pct_over_200** descending, then **risk_tier** ascending.',
        description_tr: 'Her işlemi büyüklüğüne göre banda ayır ve sayıları **merchant risk tier** bazında pivotla. **transactions** tablosunu **merchants** ile join et; **risk_tier**, **under_50** (**amount < 50** olan işlemler), **from_50_to_200** (**amount** **50** ile **200** arasında, sınırlar dahil), **over_200** (**amount > 200**) ve **pct_over_200** (o tier\'ın işlemleri içinde 200 üzerindekilerin payı, yüzde olarak 1 ondalık basamağa yuvarlı) kolonlarını göster. **pct_over_200** azalan, sonra **risk_tier** artan sırada sırala.',
        timeLimit: 15 * 60,
        difficulty: 'Medium',
        points: 15,
        dataset: 'finans_fraud',
        solution: "SELECT m.risk_tier, SUM(CASE WHEN t.amount < 50 THEN 1 ELSE 0 END) AS under_50, SUM(CASE WHEN t.amount >= 50 AND t.amount <= 200 THEN 1 ELSE 0 END) AS from_50_to_200, SUM(CASE WHEN t.amount > 200 THEN 1 ELSE 0 END) AS over_200, ROUND(100.0 * SUM(CASE WHEN t.amount > 200 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_over_200 FROM transactions t JOIN merchants m ON m.merchant_id = t.merchant_id GROUP BY m.risk_tier ORDER BY pct_over_200 DESC, m.risk_tier ASC",
        hints: [
          'SUM(CASE WHEN condition THEN 1 ELSE 0 END) counts rows that match — one per band, all in the same SELECT',
          'For the percentage use 100.0 * over_200_expression / COUNT(*) — the .0 forces decimal division, then ROUND(..., 1)'
        ],
        hints_tr: [
          'SUM(CASE WHEN koşul THEN 1 ELSE 0 END) koşula uyan satırları sayar — her bant için bir tane, hepsi aynı SELECT içinde',
          "Yüzde için 100.0 * over_200_ifadesi / COUNT(*) kullan — .0 ondalıklı bölmeyi zorlar, sonra ROUND(..., 1)"
        ],
        concepts: ['CASE WHEN', 'Conditional Aggregation', 'Pivot', 'Percentage', 'ROUND']
      },
      {
        id: 'c1-q5',
        order: 3,
        explainApproach: true,
        title: 'Accounts spending above the average account',
        title_tr: 'Ortalama hesabın üzerinde harcayan hesaplar',
        practiceTitle: 'Accounts spending above the average account (CTE)',
        practiceTitle_tr: 'Ortalama hesabın üzerinde harcayan hesaplar (CTE)',
        practiceNote: 'The average of an aggregate: a CTE (or a subquery) is the natural tool.',
        practiceNote_tr: 'Bir aggregate\'in ortalaması: CTE (ya da subquery) doğal araç.',
        description: 'Find the accounts whose total spend is above the **average total spend per account**. Each account\'s total comes from **transactions**; compare it to the average of those per-account totals. Show **account_id**, **total_spend** (rounded to 2 decimal places), and **above_avg_by** (total minus the average account total, rounded to 2 decimal places). Only accounts strictly above the average. Sort by **total_spend** descending, then **account_id** ascending, and return the top **10**.',
        description_tr: 'Toplam harcaması **hesap başına ortalama toplam harcamanın** üzerinde olan hesapları bul. Her hesabın toplamı **transactions** tablosundan gelir; bunu hesap başına toplamların ortalamasıyla karşılaştır. **account_id**, **total_spend** (2 ondalık basamağa yuvarlı) ve **above_avg_by** (toplam eksi ortalama hesap toplamı, 2 ondalık basamağa yuvarlı) kolonlarını göster. Sadece ortalamanın kesin üzerindeki hesaplar. **total_spend** azalan, sonra **account_id** artan sırada sırala ve ilk **10** satırı döndür.',
        timeLimit: 15 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'finans_fraud',
        solution: "WITH per_account AS (SELECT account_id, SUM(amount) AS total FROM transactions GROUP BY account_id), base AS (SELECT AVG(total) AS avg_total FROM per_account) SELECT p.account_id, ROUND(p.total, 2) AS total_spend, ROUND(p.total - b.avg_total, 2) AS above_avg_by FROM per_account p CROSS JOIN base b WHERE p.total > b.avg_total ORDER BY total_spend DESC, p.account_id ASC LIMIT 10",
        hints: [
          'WITH per_account AS (SELECT account_id, SUM(amount) AS total FROM transactions GROUP BY account_id) gives you one row per account to reuse twice',
          'AVG(total) over that CTE is the benchmark — put it in a second CTE (or a scalar subquery) and compare each account\'s total against it'
        ],
        hints_tr: [
          'WITH per_account AS (SELECT account_id, SUM(amount) AS total FROM transactions GROUP BY account_id) sana iki kez kullanabileceğin hesap başına tek satır verir',
          "O CTE üzerinden AVG(total) kıyas noktasıdır — ikinci bir CTE'ye (veya scalar subquery'ye) koy ve her hesabın toplamını onunla karşılaştır"
        ],
        concepts: ['CTE', 'WITH', 'Aggregate of Aggregate', 'AVG', 'LIMIT']
      },
      {
        id: 'c1-q6',
        order: 4,
        explainApproach: true,
        title: 'Largest transaction per merchant category',
        title_tr: 'Merchant kategorisi başına en büyük işlem',
        practiceTitle: 'Largest transaction per merchant category (ROW_NUMBER)',
        practiceTitle_tr: 'Merchant kategorisi başına en büyük işlem (ROW_NUMBER)',
        practiceNote: 'One way: ROW_NUMBER() partitioned by category, ordered by amount descending then txn_id, keeping row 1.',
        practiceNote_tr: 'Bir yol: kategoriye göre partition\'lanmış, amount azalan sonra txn_id sıralı ROW_NUMBER() ve 1. satırı tutmak.',
        description: 'For each **merchant category**, return the single largest transaction. Join **transactions** to **merchants** and show **category**, **txn_id**, **account_id**, and **amount**. If two transactions tie for the largest amount in a category, keep the one with the lower **txn_id**. Exactly one row per category. Sort by **category** ascending.',
        description_tr: 'Her **merchant category** için en büyük tek işlemi döndür. **transactions** tablosunu **merchants** ile join et; **category**, **txn_id**, **account_id** ve **amount** kolonlarını göster. Bir kategoride en büyük tutarda eşitlik varsa küçük **txn_id**\'li işlemi tut. Her kategori için tam olarak bir satır. **category** artan sırada sırala.',
        timeLimit: 15 * 60,
        difficulty: 'Hard',
        points: 20,
        dataset: 'finans_fraud',
        solution: "WITH ranked AS (SELECT m.category, t.txn_id, t.account_id, t.amount, ROW_NUMBER() OVER (PARTITION BY m.category ORDER BY t.amount DESC, t.txn_id ASC) AS rn FROM transactions t JOIN merchants m ON m.merchant_id = t.merchant_id) SELECT category, txn_id, account_id, amount FROM ranked WHERE rn = 1 ORDER BY category ASC",
        hints: [
          'ROW_NUMBER() OVER (PARTITION BY m.category ORDER BY t.amount DESC, t.txn_id ASC) restarts the count at 1 for every category',
          'You cannot filter on a window function in the same SELECT — wrap it in a CTE or subquery, then WHERE rn = 1'
        ],
        hints_tr: [
          'ROW_NUMBER() OVER (PARTITION BY m.category ORDER BY t.amount DESC, t.txn_id ASC) sayacı her kategori için 1\'den başlatır',
          "Window fonksiyonuna aynı SELECT içinde filtre uygulayamazsın — CTE veya subquery içine al, sonra WHERE rn = 1"
        ],
        concepts: ['ROW_NUMBER', 'PARTITION BY', 'Window Functions', 'Top-N per Group', 'CTE']
      }
    ],
    passingScore: 60
  },
  // ---------------------------------------------------------------------------
  // Revolut — the analytics screen (2026-09-12). Every question runs on the
  // neobank ledger (`finans_neobank`, src/data/neobank-data.js), the way the
  // registry requires of a member's mock (src/data/interview-archetypes.js).
  // Shape follows the sourced format: interviewquery's 2026 guide,
  // synthesised from 27 candidate reports stamped Q3 2026 — a 60-minute
  // HackerRank screen with two written SQL questions plus multiple choice,
  // on users / transactions tables. Every MCQ's correct option is COMPUTED
  // from the data by its `verify.sql` and asserted by
  // tests/revolut-mock.test.js — never hand-written. Revolut does not publish
  // the format; nothing here comes from Revolut itself.
  // ---------------------------------------------------------------------------
  {
    id: 'revolut-analytics-screen',
    // Built from dated, readable sources (docs/reads/). Lists under Company mocks.
    sourced: true,
    title: 'Revolut Data Analyst — HackerRank-Style SQL Screen',
    company: 'Revolut',
    role: 'Data Analyst',
    difficulty: 'Medium',
    totalTime: 60 * 60, // 60 minutes — the candidate-reported screen length (Q3 2026 reports)
    questionsCount: 8, // 6 multiple choice (18 min) + 2 written SQL (42 min)
    isFree: false,
    description: 'The screen candidates report for Revolut analyst roles: about 60 minutes on HackerRank, two written SQL questions plus multiple choice, on user and transaction tables. This mock runs on a synthetic multi-currency neobank ledger — users, top-ups, transactions in 12 currencies — and asks the tasks the reports name: monthly active users with completed transactions, the top 10% of users by volume, decline rates by plan, NULL handling, WHERE vs HAVING. Revolut does not publish its format; every specific is candidate-reported.',
    title_tr: 'Revolut Data Analyst — HackerRank Tarzı SQL Elemesi',
    description_tr: 'Adayların Revolut analist rolleri için aktardığı eleme: HackerRank üzerinde yaklaşık 60 dakika, iki yazılı SQL sorusu artı çoktan seçmeli; kullanıcı ve işlem tabloları üzerinde. Bu mock sentetik çok para birimli bir neobank defterinde (kullanıcılar, yüklemeler, 12 para biriminde işlemler) koşar ve raporların adını verdiği işleri sorar: tamamlanmış işlemli aylık aktif kullanıcı, hacme göre ilk %10, plana göre ret oranı, NULL, WHERE vs HAVING. Revolut formatını yayımlamaz; her ayrıntı aday aktarımıdır.',
    role_tr: 'Data Analyst',
    skills: ['Multiple Choice', 'GROUP BY', 'JOINs', 'HAVING', 'NULL Handling', 'CTEs', 'Window Functions', 'Date Functions'],
    questions: [
      // ---- Section 1: multiple choice over the ledger (6 questions, 18 min).
      {
        id: 'rv-m1',
        order: 1,
        type: 'mcq',
        title: 'Read the top row of a grouped aggregate',
        title_tr: 'Gruplanmış aggregate\'in ilk satırını oku',
        description: 'An analyst ran the query below over completed card payments in **August 2026**. Read its **first row**: which **merchant_category** is on top, and what is its **spend_gbp**?',
        description_tr: 'Bir analist aşağıdaki sorguyu **Ağustos 2026**\'daki tamamlanmış kart ödemeleri üzerinde çalıştırdı. **İlk satırını** oku: en üstteki **merchant_category** hangisi ve **spend_gbp** değeri ne?',
        timeLimit: 3 * 60,
        difficulty: 'Easy',
        points: 8,
        dataset: 'finans_neobank',
        codeSnippets: [
          {
            label: 'The query',
            label_tr: 'Sorgu',
            sql: "SELECT merchant_category,\n       COUNT(*)                 AS payments,\n       ROUND(SUM(amount_gbp), 2) AS spend_gbp\nFROM transactions\nWHERE type = 'card_payment'\n  AND status = 'completed'\n  AND ts >= '2026-08-01' AND ts < '2026-09-01'\nGROUP BY merchant_category\nORDER BY spend_gbp DESC;"
          }
        ],
        options: [
          { id: 'm1a', text: 'restaurants — spend_gbp 1509.45', text_tr: 'restaurants — spend_gbp 1509.45', value: 'restaurants|1509.45' },
          { id: 'm1b', text: 'shopping — spend_gbp 3430.43', text_tr: 'shopping — spend_gbp 3430.43', value: 'shopping|3430.43' },
          { id: 'm1c', text: 'travel — spend_gbp 3437.83', text_tr: 'travel — spend_gbp 3437.83', value: 'travel|3437.83' },
          { id: 'm1d', text: 'groceries — spend_gbp 2119.63', text_tr: 'groceries — spend_gbp 2119.63', value: 'groceries|2119.63' }
        ],
        correctOptionId: 'm1c',
        explanation: 'travel, at 3437.83. restaurants and groceries have the most payments (41 each), which is why one of them looks like the top row — but the query sorts by spend_gbp, not by payments, and ten travel payments outspend forty-one restaurant ones. shopping is 7.40 behind; read the number, not the category you expect.',
        explanation_tr: 'travel, 3437.83 ile. En çok ödeme restaurants ve groceries\'te (41\'er), bu yüzden biri ilk satırmış gibi görünür — ama sorgu payments\'a değil spend_gbp\'ye göre sıralar ve on seyahat ödemesi kırk bir restoran ödemesinden fazla harcar. shopping 7,40 geride; beklediğin kategoriyi değil sayıyı oku.',
        hints: [
          'ORDER BY spend_gbp DESC sorts by the summed amount, not by how many payments the category has',
          'Two categories are within 8 GBP of each other at the top — compare the totals, not the counts'
        ],
        hints_tr: [
          'ORDER BY spend_gbp DESC toplam tutara göre sıralar, kategorideki ödeme sayısına göre değil',
          'En üstteki iki kategori arasında 8 GBP\'den az fark var — sayıları değil toplamları karşılaştır'
        ],
        verify: { sql: "SELECT merchant_category, ROUND(SUM(amount_gbp), 2) AS spend_gbp FROM transactions WHERE type = 'card_payment' AND status = 'completed' AND ts >= '2026-08-01' AND ts < '2026-09-01' GROUP BY merchant_category ORDER BY spend_gbp DESC LIMIT 1" },
        concepts: ['GROUP BY', 'ORDER BY', 'SUM', 'Reading output']
      },
      {
        id: 'rv-m2',
        order: 2,
        type: 'mcq',
        title: 'Monthly active users, not monthly transactions',
        title_tr: 'Aylık aktif kullanıcı, aylık işlem değil',
        description: 'How many **distinct users** had at least one **completed** transaction in **August 2026**? (This is the MAU definition candidates report being asked for.)',
        description_tr: '**Ağustos 2026**\'da en az bir **tamamlanmış** işlemi olan kaç **farklı kullanıcı** var? (Adayların sorulduğunu aktardığı MAU tanımı bu.)',
        timeLimit: 3 * 60,
        difficulty: 'Easy',
        points: 8,
        dataset: 'finans_neobank',
        options: [
          { id: 'm2a', text: '456', text_tr: '456', value: '456' },
          { id: 'm2b', text: '117', text_tr: '117', value: '117' },
          { id: 'm2c', text: '112', text_tr: '112', value: '112' },
          { id: 'm2d', text: '240', text_tr: '240', value: '240' }
        ],
        correctOptionId: 'm2b',
        explanation: '117. COUNT(*) gives 456 — that is completed transactions in August, and a user with ten transactions is still one active user. 112 is July\'s MAU; 240 is every user who ever signed up. Active means COUNT(DISTINCT user_id) inside the month and status filter.',
        explanation_tr: '117. COUNT(*) 456 verir — o Ağustos\'taki tamamlanmış işlem sayısıdır ve on işlemi olan kullanıcı hâlâ tek aktif kullanıcıdır. 112 Temmuz MAU\'su; 240 kayıt olmuş herkes. Aktif, ay ve status filtresi içinde COUNT(DISTINCT user_id) demektir.',
        hints: [
          'A user with ten transactions in the month counts once — COUNT(DISTINCT user_id), not COUNT(*)',
          'Filter status = completed and the month with a half-open range on ts before counting'
        ],
        hints_tr: [
          'Ay içinde on işlemi olan kullanıcı bir kez sayılır — COUNT(*) değil COUNT(DISTINCT user_id)',
          'Saymadan önce status = completed ve ts üzerinde yarı açık ay aralığıyla filtrele'
        ],
        verify: { sql: "SELECT COUNT(DISTINCT user_id) AS mau FROM transactions WHERE status = 'completed' AND ts >= '2026-08-01' AND ts < '2026-09-01'" },
        concepts: ['COUNT DISTINCT', 'Date Filter', 'MAU']
      },
      {
        id: 'rv-m3',
        order: 3,
        type: 'mcq',
        title: 'Decline rate by plan — a rate, not a count',
        title_tr: 'Plana göre ret oranı — sayı değil oran',
        description: 'Joining **transactions** to **users** on **user_id**, over all **card_payment** rows (every status): which **plan** has the **highest decline rate** — declined card payments as a percentage of that plan\'s card payments, rounded to one decimal — and what is it?',
        description_tr: '**transactions**\'ı **user_id** üzerinden **users** ile join edip tüm **card_payment** satırlarına (her status) bakınca: hangi **plan**\'ın **ret oranı en yüksek** — o planın kart ödemeleri içinde reddedilenlerin yüzdesi, bir ondalık — ve kaç?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_neobank',
        options: [
          { id: 'm3a', text: 'standard — 2.4%', text_tr: 'standard — %2,4', value: 'standard|2.4' },
          { id: 'm3b', text: 'metal — 4.5%', text_tr: 'metal — %4,5', value: 'metal|4.5' },
          { id: 'm3c', text: 'plus — 2.7%', text_tr: 'plus — %2,7', value: 'plus|2.7' },
          { id: 'm3d', text: 'premium — 1.7%', text_tr: 'premium — %1,7', value: 'premium|1.7' }
        ],
        correctOptionId: 'm3b',
        explanation: 'metal, at 4.5%. standard has by far the most declines (34 of 1,402 attempts) — the count is highest, the rate is not. A rate is SUM(status = \'declined\') over COUNT(*) per plan; the plan with 44 attempts and 2 declines tops it. Small groups produce big rates; say so if asked.',
        explanation_tr: 'metal, %4,5 ile. En çok ret açık ara standard\'da (1.402 denemede 34) — sayı en yüksek, oran değil. Oran, plan başına COUNT(*) üzerinden SUM(status = \'declined\')\'dır; 44 denemede 2 reddi olan plan en üstte. Küçük gruplar büyük oranlar üretir; sorulursa söyle.',
        hints: [
          'The plan with the most declines is not the plan with the highest rate — divide by that plan\'s attempts',
          'SUM(status = \'declined\') counts the declines; multiply by 100.0 before dividing or you get 0'
        ],
        hints_tr: [
          'En çok reddi olan plan en yüksek oranlı plan değil — o planın deneme sayısına böl',
          'SUM(status = \'declined\') retleri sayar; bölmeden önce 100.0 ile çarp, yoksa 0 alırsın'
        ],
        verify: { sql: "SELECT u.plan, ROUND(100.0 * SUM(t.status = 'declined') / COUNT(*), 1) AS decline_pct FROM transactions t JOIN users u ON u.user_id = t.user_id WHERE t.type = 'card_payment' GROUP BY u.plan ORDER BY decline_pct DESC LIMIT 1" },
        concepts: ['INNER JOIN', 'Conditional Aggregation', 'Rates', 'GROUP BY']
      },
      {
        id: 'rv-m4',
        order: 4,
        type: 'mcq',
        title: 'WHERE or HAVING',
        title_tr: 'WHERE mi HAVING mi',
        description: 'How many users have **at least 20 completed transactions** in the whole ledger?',
        description_tr: 'Tüm defterde **en az 20 tamamlanmış işlemi** olan kaç kullanıcı var?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_neobank',
        options: [
          { id: 'm4a', text: '3325', text_tr: '3325', value: '3325' },
          { id: 'm4b', text: '211', text_tr: '211', value: '211' },
          { id: 'm4c', text: '55', text_tr: '55', value: '55' },
          { id: 'm4d', text: '101', text_tr: '101', value: '101' }
        ],
        correctOptionId: 'm4c',
        explanation: '55. The condition is on a group total, so it goes in HAVING COUNT(*) >= 20 after GROUP BY user_id, with WHERE status = \'completed\' on the rows first. 211 is every user with any completed transaction (no HAVING), 101 is the >= 10 bar, 3325 is the row count.',
        explanation_tr: '55. Koşul bir grup toplamı üzerinde, o yüzden GROUP BY user_id\'den sonra HAVING COUNT(*) >= 20\'ye gider; satırlar üzerinde önce WHERE status = \'completed\'. 211 herhangi bir tamamlanmış işlemi olan tüm kullanıcılar (HAVING yok), 101 >= 10 eşiği, 3325 satır sayısı.',
        hints: [
          'WHERE filters rows before grouping; a condition on COUNT(*) can only live in HAVING',
          'The outer count is of groups (users), not of transactions — wrap the grouped query and COUNT(*) it'
        ],
        hints_tr: [
          'WHERE satırları gruplamadan önce filtreler; COUNT(*) üzerindeki koşul yalnızca HAVING\'de yaşar',
          'Dıştaki sayım grupların (kullanıcıların), işlemlerin değil — gruplu sorguyu sarıp COUNT(*) al'
        ],
        verify: { sql: "SELECT COUNT(*) AS users FROM (SELECT user_id FROM transactions WHERE status = 'completed' GROUP BY user_id HAVING COUNT(*) >= 20)" },
        concepts: ['HAVING', 'WHERE', 'Subquery', 'GROUP BY']
      },
      {
        id: 'rv-m5',
        order: 5,
        type: 'mcq',
        title: 'COUNT(column) and NULL',
        title_tr: 'COUNT(kolon) ve NULL',
        description: 'Over the whole **transactions** table, what does `SELECT COUNT(decline_reason) FROM transactions` return? (decline_reason is NULL on every row that was not declined.)',
        description_tr: 'Tüm **transactions** tablosu üzerinde `SELECT COUNT(decline_reason) FROM transactions` ne döndürür? (decline_reason, reddedilmemiş her satırda NULL.)',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_neobank',
        options: [
          { id: 'm5a', text: '3433 — every row', text_tr: '3433 — her satır', value: '3433' },
          { id: 'm5b', text: '75 — only the declined rows', text_tr: '75 — yalnız reddedilen satırlar', value: '75' },
          { id: 'm5c', text: '2093 — the rows with a merchant category', text_tr: '2093 — merchant kategorisi olan satırlar', value: '2093' },
          { id: 'm5d', text: '698 — the rows with a counterparty', text_tr: '698 — karşı tarafı olan satırlar', value: '698' }
        ],
        correctOptionId: 'm5b',
        explanation: '75. COUNT(column) skips NULLs and COUNT(*) does not, so COUNT(decline_reason) is exactly the declined rows — the same number as SUM(status = \'declined\'). 3433 is COUNT(*); the other two count different nullable columns. The interview asks this to see whether you know which COUNT you are typing.',
        explanation_tr: '75. COUNT(kolon) NULL\'ları atlar, COUNT(*) atlamaz; bu yüzden COUNT(decline_reason) tam olarak reddedilen satırlardır — SUM(status = \'declined\') ile aynı sayı. 3433 COUNT(*); diğer ikisi başka NULL alabilen kolonları sayar. Mülakat bunu hangi COUNT\'u yazdığını bilip bilmediğini görmek için sorar.',
        hints: [
          'COUNT(*) counts rows; COUNT(col) counts rows where col IS NOT NULL',
          'Ask which rows carry a non-NULL decline_reason — and only those'
        ],
        hints_tr: [
          'COUNT(*) satırları sayar; COUNT(kolon) kolonun NULL olmadığı satırları',
          'Hangi satırlarda decline_reason NULL değil — yalnızca onları sor'
        ],
        verify: { sql: "SELECT COUNT(decline_reason) AS n FROM transactions" },
        concepts: ['NULL Handling', 'COUNT']
      },
      {
        id: 'rv-m6',
        order: 6,
        type: 'mcq',
        title: 'Share of referred signups',
        title_tr: 'Davetle gelen kayıt payı',
        description: 'What percentage of all **users** were referred by another user (**referred_by IS NOT NULL**), rounded to one decimal?',
        description_tr: 'Tüm **users** içinde başka bir kullanıcının davet ettiği (**referred_by IS NOT NULL**) kullanıcıların yüzdesi, bir ondalık?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_neobank',
        options: [
          { id: 'm6a', text: '17.1%', text_tr: '%17,1', value: '17.1' },
          { id: 'm6b', text: '82.9%', text_tr: '%82,9', value: '82.9' },
          { id: 'm6c', text: '20.6%', text_tr: '%20,6', value: '20.6' },
          { id: 'm6d', text: '41%', text_tr: '%41', value: '41' }
        ],
        correctOptionId: 'm6a',
        explanation: '17.1% — 41 referred users out of 240. 82.9% is the organic share (the complement), 20.6% is 41 divided by the 199 organic users (the wrong denominator), and 41 is the count, not a share. The denominator of a share is every row in the population, so COUNT(*) FROM users.',
        explanation_tr: '%17,1 — 240 kullanıcıdan 41\'i davetli. %82,9 organik pay (tümleyen), %20,6 41\'in 199 organik kullanıcıya bölümü (yanlış payda), 41 ise pay değil sayı. Payın paydası popülasyondaki her satırdır: COUNT(*) FROM users.',
        hints: [
          'SUM(referred_by IS NOT NULL) counts the referred; divide by COUNT(*) of ALL users, not of the organic ones',
          'Multiply by 100.0 so the division is not integer division'
        ],
        hints_tr: [
          'SUM(referred_by IS NOT NULL) davetlileri sayar; organiklere değil TÜM kullanıcıların COUNT(*)\'ına böl',
          'Bölme tam sayı bölmesi olmasın diye 100.0 ile çarp'
        ],
        verify: { sql: "SELECT ROUND(100.0 * SUM(referred_by IS NOT NULL) / COUNT(*), 1) AS referred_pct FROM users" },
        concepts: ['NULL Handling', 'Conditional Aggregation', 'Shares']
      },
      // ---- Section 2: written SQL (2 questions, 42 min). The two tasks the
      // candidate reports name first: MAU with completed transactions, and the
      // top 10% of users by transaction volume.
      // No `explainApproach` here, on purpose (2026-09-29): this mock mirrors
      // round ONE of the sourced process — the ~60-minute HackerRank screen,
      // online and untalked (interviewquery's 2026 guide, 27 candidate reports
      // stamped Q3 2026; src/revolut-sql-interview.html, `Sources`). The
      // talk-through is round two, the live session, which has no mock yet;
      // the box belongs there when it is written.
      {
        id: 'rv-q1',
        order: 7,
        title: 'Monthly active users, last three months of the ledger',
        title_tr: 'Defterin son üç ayında aylık aktif kullanıcı',
        description: 'From **transactions**, report **month** (as `YYYY-MM`, from **ts**) and **active_users** — the number of **distinct** users with at least one **completed** transaction in that month — for **June, July and August 2026** only. Order by month ascending. Expected: three rows.',
        description_tr: '**transactions** tablosundan yalnızca **Haziran, Temmuz ve Ağustos 2026** için **month** (**ts**\'den `YYYY-MM`) ve **active_users** — o ayda en az bir **tamamlanmış** işlemi olan **farklı** kullanıcı sayısı — raporla. Aya göre artan sırala. Beklenen: üç satır.',
        timeLimit: 18 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'finans_neobank',
        solution: "SELECT substr(ts, 1, 7) AS month, COUNT(DISTINCT user_id) AS active_users FROM transactions WHERE status = 'completed' AND ts >= '2026-06-01' AND ts < '2026-09-01' GROUP BY month ORDER BY month",
        hints: [
          "substr(ts, 1, 7) or strftime('%Y-%m', ts) gives the month key; GROUP BY the same expression you SELECT",
          'COUNT(DISTINCT user_id), never COUNT(*) — active users, not transactions; filter status first'
        ],
        hints_tr: [
          "Ay anahtarını substr(ts, 1, 7) ya da strftime('%Y-%m', ts) verir; SELECT ettiğin ifadeyle GROUP BY yap",
          'COUNT(*) değil COUNT(DISTINCT user_id) — işlem değil aktif kullanıcı; önce status\'ü filtrele'
        ],
        concepts: ['COUNT DISTINCT', 'Date Functions', 'GROUP BY', 'MAU']
      },
      {
        id: 'rv-q2',
        order: 8,
        title: 'Top 10% of users by completed outflow volume',
        title_tr: 'Tamamlanmış çıkış hacmine göre ilk %10 kullanıcı',
        description: 'Define a user\'s **volume_gbp** as the sum of **amount_gbp** over their **completed** transactions of type **card_payment**, **transfer_out**, **bill_payment**, **atm_withdrawal** or **fx_exchange** (money leaving the account). Return the **top 10% of users** by that volume — **user_id** and **volume_gbp** (rounded to 2 decimals) — using **NTILE(10)** over volume descending, highest first. Expected: about 20 rows; the smallest volume in the set is above 3,400.',
        description_tr: 'Bir kullanıcının **volume_gbp** değerini, **card_payment**, **transfer_out**, **bill_payment**, **atm_withdrawal** veya **fx_exchange** tipindeki (hesaptan çıkan para) **tamamlanmış** işlemlerinin **amount_gbp** toplamı olarak tanımla. Bu hacme göre **ilk %10 kullanıcıyı** — **user_id** ve **volume_gbp** (2 ondalık) — hacim azalan sırada **NTILE(10)** kullanarak döndür, en yüksek önce. Beklenen: yaklaşık 20 satır; setteki en küçük hacim 3.400\'ün üstünde.',
        timeLimit: 24 * 60,
        difficulty: 'Hard',
        points: 24,
        dataset: 'finans_neobank',
        solution: "WITH vol AS (SELECT user_id, ROUND(SUM(amount_gbp), 2) AS volume_gbp FROM transactions WHERE status = 'completed' AND type IN ('card_payment', 'transfer_out', 'bill_payment', 'atm_withdrawal', 'fx_exchange') GROUP BY user_id), ranked AS (SELECT user_id, volume_gbp, NTILE(10) OVER (ORDER BY volume_gbp DESC) AS decile FROM vol) SELECT user_id, volume_gbp FROM ranked WHERE decile = 1 ORDER BY volume_gbp DESC",
        hints: [
          'Aggregate first in a CTE (one row per user), then NTILE(10) OVER (ORDER BY volume_gbp DESC) in a second step — window functions cannot wrap an aggregate in the same SELECT',
          'The top 10% is decile = 1 when the ORDER BY is descending; filter on it in the outer query'
        ],
        hints_tr: [
          'Önce bir CTE\'de topla (kullanıcı başına bir satır), sonra ikinci adımda NTILE(10) OVER (ORDER BY volume_gbp DESC) — pencere fonksiyonu aynı SELECT\'te aggregate\'i saramaz',
          'ORDER BY azalanken ilk %10 decile = 1\'dir; dış sorguda ona göre filtrele'
        ],
        concepts: ['CTE', 'NTILE', 'Window Functions', 'GROUP BY', 'Top-N']
      }
    ],
    passingScore: 60
  },
  {
    // ---------------------------------------------------------------------------
    // Stripe — a practice screen (2026-12-04). Every question runs on the
    // payments ledger (`finans_payments`, src/data/payments-data.js), the way
    // the registry requires of a member's mock (src/data/interview-archetypes.js).
    // What is sourced: the QUESTION SHAPES — the dated reports in
    // docs/reads/companies/stripe.md (re-read 2026-12-03) describe SQL and
    // metrics questions where choosing the metric is the hard part, approval
    // and decline shares, and a dispute rate by merchant. What is OURS: four
    // written questions in 30 minutes. Only one report gives a length and a
    // count for an analyst round, and one report is not a format, so this is
    // labelled a practice screen and never Stripe's. No multiple choice: no
    // source describes any. Written answers are graded on the rows, like every
    // other written mock question; `gradingNotes` say what full marks need.
    // Every reference number is pinned by tests/stripe-mock.test.js.
    // No `explainApproach`: the box stays only where a live round grades the
    // reasoning (tests/mock-approach.test.js).
    // ---------------------------------------------------------------------------
    id: 'stripe-payments-screen',
    // Its question shapes come from dated, readable sources. Lists under Company mocks.
    sourced: true,
    title: 'Stripe Data Analyst — SQL and Metrics Practice Screen',
    company: 'Stripe',
    role: 'Data Analyst',
    difficulty: 'Medium',
    totalTime: 30 * 60, // our choice: four written questions, 6 + 8 + 8 + 8 minutes
    questionsCount: 4,
    isFree: false,
    description: 'A practice screen, not Stripe\'s format: four written SQL and metrics questions in 30 minutes on a synthetic payments ledger (merchants, charges, refunds, disputes, fees). Candidate reports describe SQL and metrics questions where choosing the metric is the hard part; these are approval rate, dispute rate by value, refund rate and repeat customers, each with its denominator to get right. The length and the count are ours. Stripe does not publish the format of its rounds, and this mock is not affiliated with or endorsed by Stripe.',
    title_tr: 'Stripe Data Analyst — SQL ve Metrik Pratik Elemesi',
    description_tr: 'Bir pratik eleme, Stripe\'ın formatı değil: sentetik bir ödeme defterinde (işyerleri, ödemeler, iadeler, itirazlar, ücretler) 30 dakikada dört yazılı SQL ve metrik sorusu. Aday aktarımları, zor kısmın metriği seçmek olduğu SQL ve metrik sorularını anlatıyor; buradakiler onay oranı, tutara göre itiraz oranı, iade oranı ve tekrar eden müşteriler, her birinde doğru kurulması gereken bir payda var. Süre ve soru sayısı bizim seçimimiz. Stripe turlarının formatını yayımlamaz ve bu mock Stripe ile bağlantılı ya da onun onaylı değildir.',
    // A practice screen's own lines in the app (2026-12-04, A2's flip
    // blocker): the Interview tab's target pin reads `pinSub`, the prep card
    // and the Coach's mock offer read `formatLine`, each before its
    // sourced-format copy (Capital One's, Revolut's). Every mock that says
    // "not {company}'s format" carries all five: tests/practice-screen-copy.test.js.
    pinSub: 'A practice screen, not Stripe\'s format: the question shapes come from candidate reports, the length and the count are ours. Everything below is general practice.',
    pinSub_tr: 'Bir pratik eleme, Stripe\'ın formatı değil: soru şekilleri aday aktarımlarından, süre ve soru sayısı bizim. Aşağıdakiler genel pratik.',
    formatLine: 'This mock is our practice screen, not Stripe\'s format. SQL Quest is not affiliated with Stripe, and the result measures our own material.',
    formatLine_tr: 'Bu mock bizim pratik elememiz, Stripe\'ın formatı değil. SQL Quest Stripe ile bağlantılı değildir; sonuç kendi materyalimizi ölçer.',
    // English only, like the three surfaces that read it (the curriculum mock
    // step, the `coach_mock` and `mock_link` Pro modals): instead of "the way
    // the real round is asked" / "sit the screen before you sit the screen".
    clockLine: 'Our practice screen, not Stripe\'s format: the reported shapes under a clock.',
    role_tr: 'Data Analyst',
    skills: ['Metric Definition', 'Conditional Aggregation', 'JOINs', 'Fan-out', 'CTEs', 'HAVING'],
    questions: [
      {
        id: 'sp-q1',
        order: 1,
        title: 'Approval rate by merchant category, October 2026',
        title_tr: 'Ekim 2026\'da işyeri kategorisine göre onay oranı',
        description: 'From **charges** joined to **merchants**, report each **category**\'s **attempts** (every charge created in October 2026, any status) and **approval_pct** (succeeded attempts as a percentage of attempts, rounded to 1 decimal). Order by **approval_pct** ascending, then **category**.',
        description_tr: '**charges** ile **merchants**\'ı join ederek her **category** için **attempts** (Ekim 2026\'da oluşturulan her ödeme, her durum) ve **approval_pct** (başarılı denemelerin denemelere yüzdesi, 1 ondalık) raporla. **approval_pct** artan, sonra **category** sırala.',
        timeLimit: 6 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'finans_payments',
        solution: "SELECT m.category, COUNT(*) AS attempts, ROUND(100.0 * SUM(c.status = 'succeeded') / COUNT(*), 1) AS approval_pct FROM charges c JOIN merchants m ON m.merchant_id = c.merchant_id WHERE c.created_at >= '2026-10-01' AND c.created_at < '2026-11-01' GROUP BY m.category ORDER BY approval_pct, m.category",
        gradingNotes: 'Reference: six rows, marketplace first at 76.5% of 17 attempts, ecommerce and food_delivery last at 100%. Graded on the rows. Full marks need: every attempt in the denominator, failed ones included (filtering status in WHERE makes every rate 100); a half-open October range on created_at; 100.0 so the division is not integer division.',
        gradingNotes_tr: 'Referans: altı satır; ilk sırada 17 denemede %76,5 ile marketplace, sonda %100 ile ecommerce ve food_delivery. Satırlar üzerinden puanlanır. Tam puan için: paydada başarısızlar dahil her deneme (status\'ü WHERE\'de filtrelemek her oranı 100 yapar); created_at üzerinde yarı açık Ekim aralığı; bölme tam sayı bölmesi olmasın diye 100.0.',
        hints: [
          'SUM(c.status = \'succeeded\') counts approvals; COUNT(*) counts attempts',
          'The status filter belongs in the numerator, not in WHERE'
        ],
        hints_tr: [
          'SUM(c.status = \'succeeded\') onayları, COUNT(*) denemeleri sayar',
          'Status koşulu WHERE\'e değil paya aittir'
        ],
        concepts: ['Conditional Aggregation', 'Rates', 'INNER JOIN', 'Date Filter']
      },
      {
        id: 'sp-q2',
        order: 2,
        title: 'Dispute rate by value, per category',
        title_tr: 'Kategori başına tutara göre itiraz oranı',
        description: 'Over **succeeded** charges created in **September and October 2026**, report each **category**\'s **gross_usd** (sum of charge **amount**), **disputed_usd** (sum of **disputes.amount** on those charges, 0 if none) and **dispute_rate_pct** (disputed over gross, rounded to 2 decimals); round the dollar columns to 2 decimals. Order by **dispute_rate_pct** descending, then **category**.',
        description_tr: '**Eylül ve Ekim 2026**\'da oluşturulan **başarılı** ödemeler üzerinden her **category** için **gross_usd** (ödeme **amount** toplamı), **disputed_usd** (bu ödemelerdeki **disputes.amount** toplamı, yoksa 0) ve **dispute_rate_pct** (itiraz edilenin brüte oranı, 2 ondalık) raporla; dolar kolonlarını 2 ondalığa yuvarla. **dispute_rate_pct** azalan, sonra **category** sırala.',
        timeLimit: 8 * 60,
        difficulty: 'Medium',
        points: 25,
        dataset: 'finans_payments',
        solution: "SELECT m.category, ROUND(SUM(c.amount), 2) AS gross_usd, ROUND(COALESCE(SUM(d.amount), 0), 2) AS disputed_usd, ROUND(100.0 * COALESCE(SUM(d.amount), 0) / SUM(c.amount), 2) AS dispute_rate_pct FROM charges c JOIN merchants m ON m.merchant_id = c.merchant_id LEFT JOIN disputes d ON d.charge_id = c.charge_id WHERE c.status = 'succeeded' AND c.created_at >= '2026-09-01' AND c.created_at < '2026-11-01' GROUP BY m.category ORDER BY dispute_rate_pct DESC, m.category",
        gradingNotes: 'Reference: digital_goods 42.06% (172.38 of 409.81), travel 13.28%, marketplace 6.19%, saas 4.35%, then ecommerce and food_delivery at 0. Graded on the rows. Full marks need: a LEFT JOIN, so categories with no dispute stay at 0 instead of vanishing; the window on the charge date, not the dispute date; a value rate, not a count. Say why value and count can rank categories differently: one travel dispute outweighs ten small ones.',
        gradingNotes_tr: 'Referans: digital_goods %42,06 (409,81\'in 172,38\'i), travel %13,28, marketplace %6,19, saas %4,35, sonra 0 ile ecommerce ve food_delivery. Satırlar üzerinden puanlanır. Tam puan için: itirazı olmayan kategoriler kaybolmasın, 0\'da kalsın diye LEFT JOIN; pencere itiraz tarihine değil ödeme tarihine göre; sayı oranı değil tutar oranı. Tutar ve sayının kategorileri neden farklı sıralayabildiğini söyle: tek bir seyahat itirazı on küçük itirazdan ağır basar.',
        hints: [
          'LEFT JOIN disputes and COALESCE the missing sums to 0',
          'Filter the charge dates; a dispute can open weeks after its charge'
        ],
        hints_tr: [
          'disputes\'u LEFT JOIN et, eksik toplamları COALESCE ile 0 yap',
          'Ödeme tarihlerini filtrele; bir itiraz ödemeden haftalar sonra açılabilir'
        ],
        concepts: ['LEFT JOIN', 'COALESCE', 'Rates', 'Metric Definition']
      },
      {
        id: 'sp-q3',
        order: 3,
        title: 'Refund rate per merchant, October charges',
        title_tr: 'Ekim ödemelerinde işyeri başına iade oranı',
        description: 'For merchants with **at least 5 succeeded** charges created in **October 2026**, report **merchant** (**merchants.name**), **charges** (those succeeded charges) and **refund_rate_pct**: the **refunds.amount** on those charges, whenever refunded, as a percentage of their **amount**, rounded to 2 decimals (0 if none). A charge can carry **two** partial refunds. Order by **refund_rate_pct** descending, then **merchant**.',
        description_tr: '**Ekim 2026**\'da oluşturulmuş **en az 5 başarılı** ödemesi olan işyerleri için **merchant** (**merchants.name**), **charges** (o başarılı ödemeler) ve **refund_rate_pct** raporla: bu ödemelerdeki **refunds.amount** toplamı, ne zaman iade edildiğinden bağımsız, ödemelerin **amount** toplamına yüzde olarak, 2 ondalık (yoksa 0). Bir ödemenin **iki** kısmi iadesi olabilir. **refund_rate_pct** azalan, sonra **merchant** sırala.',
        timeLimit: 8 * 60,
        difficulty: 'Medium',
        points: 25,
        dataset: 'finans_payments',
        solution: "WITH r AS (SELECT charge_id, SUM(amount) AS refunded FROM refunds GROUP BY charge_id) SELECT m.name AS merchant, COUNT(*) AS charges, ROUND(100.0 * COALESCE(SUM(r.refunded), 0) / SUM(c.amount), 2) AS refund_rate_pct FROM charges c JOIN merchants m ON m.merchant_id = c.merchant_id LEFT JOIN r ON r.charge_id = c.charge_id WHERE c.status = 'succeeded' AND c.created_at >= '2026-10-01' AND c.created_at < '2026-11-01' GROUP BY m.merchant_id, m.name HAVING COUNT(*) >= 5 ORDER BY refund_rate_pct DESC, merchant",
        gradingNotes: 'Reference: eleven merchants, Harbor Stays first at 20.47%, Pixelvault 11.56% on 7 charges, Lumen Notes 7.31% on 8, Saltbox Kitchen 4.2% on 11. Graded on the rows. The trap: joining refunds row by row repeats a charge that has two partial refunds, so its amount is counted twice; Pixelvault then reads 9.92% on 8 charges. Sum refunds per charge first, then join. HAVING, not WHERE, holds the minimum.',
        gradingNotes_tr: 'Referans: on bir işyeri; ilk sırada %20,47 ile Harbor Stays, 7 ödemede %11,56 ile Pixelvault, 8 ödemede %7,31 ile Lumen Notes, 11 ödemede %4,2 ile Saltbox Kitchen. Satırlar üzerinden puanlanır. Tuzak: iadeleri satır satır join etmek iki kısmi iadesi olan ödemeyi tekrarlar ve tutarı iki kez sayılır; Pixelvault o zaman 8 ödemede %9,92 görünür. Önce iadeleri ödeme başına topla, sonra join et. Alt sınırı WHERE değil HAVING tutar.',
        hints: [
          'Sum refunds per charge_id in a CTE so each charge meets one row',
          'The minimum of five is a condition on a count: HAVING'
        ],
        hints_tr: [
          'Her ödeme tek satırla eşleşsin diye iadeleri bir CTE\'de charge_id başına topla',
          'Beşlik alt sınır bir sayım üzerindeki koşuldur: HAVING'
        ],
        concepts: ['CTE', 'Fan-out', 'LEFT JOIN', 'HAVING', 'Rates']
      },
      {
        id: 'sp-q4',
        order: 4,
        title: 'Repeat customers by category',
        title_tr: 'Kategoriye göre tekrar eden müşteriler',
        description: 'A **repeat customer** paid the **same merchant** at least twice (two **succeeded** charges, any dates in the ledger). Per **category**, report **customers** (distinct customer-and-merchant pairs with a succeeded charge), **repeat_customers** and **repeat_pct** (rounded to 1 decimal). Order by **repeat_pct** descending, then **category**.',
        description_tr: '**Tekrar eden müşteri**, **aynı işyerine** en az iki kez ödemiş müşteridir (iki **başarılı** ödeme, defterdeki herhangi bir tarih). Her **category** için **customers** (başarılı ödemesi olan farklı müşteri ve işyeri çiftleri), **repeat_customers** ve **repeat_pct** (1 ondalık) raporla. **repeat_pct** azalan, sonra **category** sırala.',
        timeLimit: 8 * 60,
        difficulty: 'Hard',
        points: 30,
        dataset: 'finans_payments',
        solution: "WITH pc AS (SELECT m.category, c.merchant_id, c.customer_id, COUNT(*) AS paid FROM charges c JOIN merchants m ON m.merchant_id = c.merchant_id WHERE c.status = 'succeeded' GROUP BY m.category, c.merchant_id, c.customer_id) SELECT category, COUNT(*) AS customers, SUM(paid >= 2) AS repeat_customers, ROUND(100.0 * SUM(paid >= 2) / COUNT(*), 1) AS repeat_pct FROM pc GROUP BY category ORDER BY repeat_pct DESC, category",
        gradingNotes: 'Reference: saas first at 42.3% (22 of 52), ecommerce last at 23.1% (6 of 26). Graded on the rows. Full marks need: the grain first, one row per customer and merchant in a CTE, then a second GROUP BY by category; only succeeded charges, so a declined attempt and its retry are one payment, not a repeat. Say what the metric leaves out: a customer of two merchants in one category counts twice, once per merchant.',
        gradingNotes_tr: 'Referans: ilk sırada %42,3 ile saas (52\'de 22), sonda %23,1 ile ecommerce (26\'da 6). Satırlar üzerinden puanlanır. Tam puan için: önce tanecik, bir CTE\'de müşteri ve işyeri başına bir satır, sonra kategoriye göre ikinci bir GROUP BY; yalnız başarılı ödemeler, ki reddedilen deneme ve tekrarı tek ödeme sayılsın, tekrar değil. Metriğin neyi dışarıda bıraktığını söyle: aynı kategoride iki işyerinin müşterisi, işyeri başına bir kez olmak üzere iki kez sayılır.',
        hints: [
          'Count paid charges per (merchant_id, customer_id) first, then group those rows by category',
          'SUM(paid >= 2) counts the repeat pairs'
        ],
        hints_tr: [
          'Önce (merchant_id, customer_id) başına ödenen ödemeleri say, sonra o satırları kategoriye göre grupla',
          'SUM(paid >= 2) tekrar eden çiftleri sayar'
        ],
        concepts: ['CTE', 'GROUP BY', 'Grain', 'Conditional Aggregation']
      }
    ],
    passingScore: 60
  },
  {
    // ============ METRICS & CASE ROUND (2026-11-22, lanes C5/B3) ============
    // The half of a data interview that is not a query. The company research
    // our pages cite (docs/reads/company-research-2026-11-20.md and -11-22.md)
    // reports a metrics or case round next to the SQL at Chime, Coinbase,
    // PayPal and Monzo; nothing in the product practised it. Same engine as
    // every other mock: nine multiple-choice items and three written SQL
    // items, no new question type.
    //
    // Every number below is computed from finans_neobank or finans_fraud by a
    // query pinned in tests/metrics-case-round.test.js — the correct option by
    // its `verify.sql`, every wrong option by its own query in the test. One
    // input is a given the case states, not data: the £1,440 acquisition spend
    // in cr-m5 (no dataset holds ad spend); the test pins the arithmetic on it.
    //
    // Free tier: `freeQuestionCount: 3` — a free person sits the first three
    // (src/utils/case-round.js), then meets the Pro modal, reason 'case_round'.
    // The company-set gate's shape (first 3 free), not a price change.
    id: 'metrics-case-round',
    title: 'Metrics & Case Round',
    company: 'General',
    role: 'Data Analyst / Data Scientist',
    difficulty: 'Medium',
    totalTime: 60 * 60, // 9 multiple choice × 3 min + written SQL 10 + 10 + 13 min
    questionsCount: 12,
    isFree: false,
    freeQuestionCount: 3,
    description: 'The half of a data interview that is not a query. Define a metric (numerator, denominator, window, edge cases), catch a wrong denominator, compare retention counted from signup with retention counted from the first transaction, work LTV, CAC and CPA, read a fraud rate while chargebacks are still arriving, say a result plainly to a non-technical reader, then write the SQL for the metric. Every number is computed from the neobank ledger and the card-fraud data. The first 3 are free.',
    title_tr: 'Metrik ve Vaka Turu',
    description_tr: 'Veri mülakatının sorgu olmayan yarısı. Bir metriği tanımla (pay, payda, zaman penceresi, uç durumlar), yanlış paydayı yakala, kayıttan sayılan retention ile ilk işlemden sayılanı karşılaştır, LTV, CAC ve CPA hesapla, chargeback\'ler hâlâ gelirken fraud oranını oku, sonucu teknik olmayan birine sade söyle, sonra metriğin SQL\'ini yaz. Her sayı neobank defteri ve kart-fraud verisinden hesaplanır. İlk 3 ücretsiz.',
    role_tr: 'Data Analyst / Data Scientist',
    skills: ['Metric Definition', 'Denominators', 'Retention', 'LTV / CAC / CPA', 'Fraud Rates', 'Conditional Aggregation', 'CTEs', 'Date Functions'],
    questions: [
      // ---- Free: the first three (freeQuestionCount).
      {
        id: 'cr-m1',
        order: 1,
        type: 'mcq',
        title: 'Define the metric: who counts as active',
        title_tr: 'Metriği tanımla: kim aktif sayılır',
        description: 'Product asks: **what share of our customers actively used their account in August 2026?** In this ledger, **subscription_fee** rows are plan fees the bank charges and **transfer_in** rows are money someone else sent; neither is something the customer did. Which definition, and which number, answers the question?',
        description_tr: 'Ürün ekibi soruyor: **Ağustos 2026\'da müşterilerimizin ne kadarı hesabını aktif kullandı?** Bu defterde **subscription_fee** satırları bankanın kestiği plan ücretleri, **transfer_in** satırları başkasının gönderdiği paradır; ikisi de müşterinin yaptığı bir şey değil. Hangi tanım ve hangi sayı soruyu cevaplar?',
        timeLimit: 3 * 60,
        difficulty: 'Easy',
        points: 8,
        dataset: 'finans_neobank',
        options: [
          { id: 'cr1a', text: '117 of 240 = 48.8% — any completed transaction in August, over everyone signed up by 31 August', text_tr: '240\'ta 117 = %48,8 — Ağustos\'ta herhangi bir tamamlanmış işlem, 31 Ağustos\'a kadar kayıt olan herkese bölünmüş', value: '117|240|48.8' },
          { id: 'cr1b', text: '89 of 240 = 37.1% — a completed card payment, transfer out, bill, ATM withdrawal or FX exchange in August, over everyone signed up by 31 August', text_tr: '240\'ta 89 = %37,1 — Ağustos\'ta tamamlanmış kart ödemesi, giden transfer, fatura, ATM çekimi ya da döviz işlemi, 31 Ağustos\'a kadar kayıt olan herkese bölünmüş', value: '89|240|37.1' },
          { id: 'cr1c', text: '89 of 228 = 39.0% — the same customer-started transactions, over users who signed up before August', text_tr: '228\'de 89 = %39,0 — aynı müşteri kaynaklı işlemler, Ağustos\'tan önce kayıt olanlara bölünmüş', value: '89|228|39.0' },
          { id: 'cr1d', text: '117 of 228 = 51.3% — any completed transaction, over users who signed up before August', text_tr: '228\'de 117 = %51,3 — herhangi bir tamamlanmış işlem, Ağustos\'tan önce kayıt olanlara bölünmüş', value: '117|228|51.3' }
        ],
        correctOptionId: 'cr1b',
        explanation: '89 of 240, 37.1%. The numerator is people who did something: a plan fee is charged to a customer who never opened the app, and an incoming transfer is someone else\'s action, so counting any completed row lifts 89 to 117. The denominator is everyone who could have been active in August, which includes the 12 who signed up during it. Say both edge cases out loud: that is what the round grades.',
        explanation_tr: '240\'ta 89, %37,1. Pay, bir şey yapmış insanlardır: plan ücreti uygulamayı hiç açmamış müşteriye de kesilir, gelen transfer başkasının eylemidir; herhangi bir tamamlanmış satırı saymak 89\'u 117\'ye çıkarır. Payda Ağustos\'ta aktif olabilecek herkestir; Ağustos içinde kayıt olan 12 kişi de dahil. İki uç durumu da yüksek sesle söyle: tur bunu puanlar.',
        hints: [
          'Ask of each row type: did the customer do this, or did it happen to them?',
          'The denominator is everyone who existed during the month, including people who joined in it'
        ],
        hints_tr: [
          'Her satır tipine sor: bunu müşteri mi yaptı, yoksa müşterinin başına mı geldi?',
          'Payda o ay boyunca var olan herkestir; ay içinde katılanlar da dahil'
        ],
        verify: { sql: "SELECT (SELECT COUNT(DISTINCT user_id) FROM transactions WHERE status = 'completed' AND type IN ('card_payment', 'transfer_out', 'bill_payment', 'atm_withdrawal', 'fx_exchange') AND ts >= '2026-08-01' AND ts < '2026-09-01') AS active_users, (SELECT COUNT(*) FROM users WHERE signup_date < '2026-09-01') AS users, ROUND(100.0 * (SELECT COUNT(DISTINCT user_id) FROM transactions WHERE status = 'completed' AND type IN ('card_payment', 'transfer_out', 'bill_payment', 'atm_withdrawal', 'fx_exchange') AND ts >= '2026-08-01' AND ts < '2026-09-01') / (SELECT COUNT(*) FROM users WHERE signup_date < '2026-09-01'), 1) AS active_rate_pct" },
        concepts: ['Metric Definition', 'Numerator', 'Denominator', 'Edge Cases']
      },
      {
        id: 'cr-m2',
        order: 2,
        type: 'mcq',
        title: 'Spot the wrong denominator: spend per active user',
        title_tr: 'Yanlış paydayı yakala: aktif kullanıcı başına harcama',
        description: 'The query below is meant to return **average August 2026 card spend per active card user**. It returns **65.31**. What is the right number?',
        description_tr: 'Aşağıdaki sorgu **Ağustos 2026\'da aktif kart kullanıcısı başına ortalama kart harcamasını** döndürmek için yazıldı. **65.31** döndürüyor. Doğru sayı nedir?',
        timeLimit: 3 * 60,
        difficulty: 'Easy',
        points: 8,
        dataset: 'finans_neobank',
        codeSnippets: [
          {
            label: 'The query',
            label_tr: 'Sorgu',
            sql: "SELECT ROUND(SUM(amount_gbp) / COUNT(*), 2) AS spend_per_active_user\nFROM transactions\nWHERE type = 'card_payment'\n  AND status = 'completed'\n  AND ts >= '2026-08-01' AND ts < '2026-09-01';"
          }
        ],
        options: [
          { id: 'cr2a', text: '65.31 — the query is right as written', text_tr: '65.31 — sorgu yazıldığı haliyle doğru', value: '65.31' },
          { id: 'cr2b', text: '62.59 — the same total over all 240 signed-up users', text_tr: '62.59 — aynı toplam, kayıtlı 240 kullanıcının hepsine bölünmüş', value: '62.59' },
          { id: 'cr2c', text: '182.54 — every card payment, declined and reversed included, over the users who made them', text_tr: '182.54 — reddedilen ve iade edilenler dahil her kart ödemesi, yapanlara bölünmüş', value: '182.54' },
          { id: 'cr2d', text: '180.97 — the same total over COUNT(DISTINCT user_id), the 83 people who paid by card', text_tr: '180.97 — aynı toplam, COUNT(DISTINCT user_id) yani kartla ödeyen 83 kişiye bölünmüş', value: '180.97' }
        ],
        correctOptionId: 'cr2d',
        explanation: '180.97. COUNT(*) counts the 230 payments, so the query returns spend per transaction and labels it per user. "Per active user" divides by distinct people who were active: 15,020.88 over 83. Dividing by all 240 users answers a different question (spend per customer), and adding declined and reversed rows counts money that never moved.',
        explanation_tr: '180.97. COUNT(*) 230 ödemeyi sayar; sorgu işlem başına harcamayı döndürüp kullanıcı başına diye adlandırıyor. "Aktif kullanıcı başına", aktif olan farklı kişilere böler: 15.020,88 / 83. 240 kullanıcının hepsine bölmek başka bir soruyu (müşteri başına harcama) cevaplar; reddedilen ve iade edilen satırları eklemek hiç hareket etmemiş parayı sayar.',
        hints: [
          'Read the metric name, then read what the denominator actually counts',
          'Per user means one per person: COUNT(DISTINCT user_id)'
        ],
        hints_tr: [
          'Metriğin adını oku, sonra paydanın gerçekte neyi saydığını oku',
          'Kullanıcı başına, kişi başına bir demek: COUNT(DISTINCT user_id)'
        ],
        verify: { sql: "SELECT ROUND(SUM(amount_gbp) / COUNT(DISTINCT user_id), 2) AS spend_per_active_user FROM transactions WHERE type = 'card_payment' AND status = 'completed' AND ts >= '2026-08-01' AND ts < '2026-09-01'" },
        concepts: ['Denominators', 'COUNT DISTINCT', 'Per-user metrics']
      },
      {
        id: 'cr-m3',
        order: 3,
        type: 'mcq',
        title: 'Retention from signup vs from first transaction',
        title_tr: 'Kayıttan ve ilk işlemden retention',
        description: 'Cohort: the **87 users who signed up January–June 2026**. A user is **retained** if they made at least one completed card payment, transfer out, bill payment, ATM withdrawal or FX exchange on **days 7–13 after day zero**. The interviewer asks for two numbers: day zero = the **signup date**, and day zero = the date of the user\'s **first** such transaction. (Users who never made one have no first transaction.) Which pair is right?',
        description_tr: 'Kohort: **Ocak–Haziran 2026\'da kayıt olan 87 kullanıcı**. Bir kullanıcı, **sıfırıncı günden sonraki 7.–13. günlerde** en az bir tamamlanmış kart ödemesi, giden transfer, fatura ödemesi, ATM çekimi ya da döviz işlemi yaptıysa **retained** sayılır. Mülakatçı iki sayı istiyor: sıfırıncı gün = **kayıt tarihi**, ve sıfırıncı gün = kullanıcının bu türdeki **ilk** işleminin tarihi. (Hiç yapmamış kullanıcının ilk işlemi yoktur.) Hangi çift doğru?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_neobank',
        options: [
          { id: 'cr3a', text: 'From signup 14.9% (13 of 87) · from first transaction 20.7% (18 of 87)', text_tr: 'Kayıttan %14,9 (87\'de 13) · ilk işlemden %20,7 (87\'de 18)', value: '13|87|18|87' },
          { id: 'cr3b', text: 'From signup 18.6% (13 of 70) · from first transaction 25.7% (18 of 70)', text_tr: 'Kayıttan %18,6 (70\'te 13) · ilk işlemden %25,7 (70\'te 18)', value: '13|70|18|70' },
          { id: 'cr3c', text: 'From signup 14.9% (13 of 87) · from first transaction 25.7% (18 of 70)', text_tr: 'Kayıttan %14,9 (87\'de 13) · ilk işlemden %25,7 (70\'te 18)', value: '13|87|18|70' },
          { id: 'cr3d', text: 'From signup 25.7% (18 of 70) · from first transaction 14.9% (13 of 87)', text_tr: 'Kayıttan %25,7 (70\'te 18) · ilk işlemden %14,9 (87\'de 13)', value: '18|70|13|87' }
        ],
        correctOptionId: 'cr3c',
        explanation: '14.9% from signup, 25.7% from first transaction. Moving day zero changes two things at once: the window moves to each user\'s own start, and the denominator drops to the 70 who ever transacted, because the 17 who never did have no day zero. The second number is higher partly because it leaves out everyone who never started. Neither is wrong; say which one you report and what it excludes.',
        explanation_tr: 'Kayıttan %14,9, ilk işlemden %25,7. Sıfırıncı günü kaydırmak iki şeyi birden değiştirir: pencere her kullanıcının kendi başlangıcına kayar, payda da hiç işlem yapmamış 17 kişinin sıfırıncı günü olmadığı için 70\'e düşer. İkinci sayı kısmen hiç başlamayanları dışarıda bıraktığı için yüksek. İkisi de yanlış değil; hangisini raporladığını ve neyi dışarıda bıraktığını söyle.',
        hints: [
          'Who is in the denominator when day zero is the first transaction?',
          'A user with no transaction has a signup date but no first-transaction date'
        ],
        hints_tr: [
          'Sıfırıncı gün ilk işlem olunca paydada kim var?',
          'İşlemi olmayan kullanıcının kayıt tarihi var ama ilk işlem tarihi yok'
        ],
        verify: { sql: "WITH ui AS (SELECT user_id, date(ts) AS d FROM transactions WHERE status = 'completed' AND type IN ('card_payment', 'transfer_out', 'bill_payment', 'atm_withdrawal', 'fx_exchange')), c AS (SELECT u.user_id, u.signup_date, (SELECT MIN(d) FROM ui WHERE ui.user_id = u.user_id) AS first_d FROM users u WHERE u.signup_date >= '2026-01-01' AND u.signup_date < '2026-07-01') SELECT SUM(EXISTS (SELECT 1 FROM ui WHERE ui.user_id = c.user_id AND ui.d BETWEEN date(c.signup_date, '+7 day') AND date(c.signup_date, '+13 day'))) AS retained_signup, COUNT(*) AS cohort, SUM(first_d IS NOT NULL AND EXISTS (SELECT 1 FROM ui WHERE ui.user_id = c.user_id AND ui.d BETWEEN date(c.first_d, '+7 day') AND date(c.first_d, '+13 day'))) AS retained_first, COUNT(first_d) AS activated FROM c" },
        concepts: ['Retention', 'Cohorts', 'Day zero', 'Denominator']
      },
      // ---- Pro from here.
      {
        id: 'cr-m4',
        order: 4,
        type: 'mcq',
        title: 'LTV input: six-month revenue per signup',
        title_tr: 'LTV girdisi: kayıt başına altı aylık gelir',
        description: 'Revenue in this ledger is **fee_gbp** on completed transactions plus **amount_gbp** on completed **subscription_fee** rows (plan fees). For the **48 users who signed up July–September 2025**, what is the **revenue per signup in each user\'s first six months** (transactions before signup date + 6 months)?',
        description_tr: 'Bu defterde gelir, tamamlanmış işlemlerdeki **fee_gbp** artı tamamlanmış **subscription_fee** satırlarındaki **amount_gbp**\'dir (plan ücretleri). **Temmuz–Eylül 2025\'te kayıt olan 48 kullanıcı** için, **her kullanıcının ilk altı ayında kayıt başına gelir** nedir (kayıt tarihi + 6 aydan önceki işlemler)?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_neobank',
        options: [
          { id: 'cr4a', text: '£8.41 — 184.95 over the 22 users who paid anything', text_tr: '£8,41 — 184,95, herhangi bir şey ödeyen 22 kullanıcıya bölünmüş', value: '8.41' },
          { id: 'cr4b', text: '£0.88 — transaction fees only, plan fees left out, over 48', text_tr: '£0,88 — yalnız işlem ücretleri, plan ücretleri hariç, 48\'e bölünmüş', value: '0.88' },
          { id: 'cr4c', text: '£184.95 — the cohort\'s six-month revenue', text_tr: '£184,95 — kohortun altı aylık geliri', value: '184.95' },
          { id: 'cr4d', text: '£3.85 — 184.95 over all 48 signups', text_tr: '£3,85 — 184,95, 48 kaydın hepsine bölünmüş', value: '3.85' }
        ],
        correctOptionId: 'cr4d',
        explanation: '£3.85. LTV is compared with what it cost to acquire a signup, so it is per signup: 184.95 over all 48, including the 26 who paid nothing in six months. Dividing by the 22 payers gives revenue per paying user, which is a different metric. Plan fees are most of the revenue here, and dropping them gives 0.88. The six-month window is fixed per user so early and late signups are measured on the same clock.',
        explanation_tr: '£3,85. LTV bir kaydı edinmenin maliyetiyle karşılaştırılır, o yüzden kayıt başınadır: 184,95 / 48, altı ayda hiçbir şey ödemeyen 26 kişi dahil. 22 ödeyene bölmek ödeyen kullanıcı başına geliri verir; o başka bir metrik. Buradaki gelirin çoğu plan ücretleri; onları atmak 0,88 verir. Altı aylık pencere her kullanıcıya göre sabitlenir ki erken ve geç kayıtlar aynı saatle ölçülsün.',
        hints: [
          'LTV gets divided by CAC later, and CAC is per signup',
          'Two revenue sources: transaction fees and the plan fee rows'
        ],
        hints_tr: [
          'LTV sonra CAC\'ye bölünür ve CAC kayıt başınadır',
          'İki gelir kaynağı var: işlem ücretleri ve plan ücreti satırları'
        ],
        verify: { sql: "WITH c AS (SELECT user_id, signup_date FROM users WHERE signup_date >= '2025-07-01' AND signup_date < '2025-10-01') SELECT ROUND(SUM(CASE WHEN t.status = 'completed' THEN t.fee_gbp + CASE WHEN t.type = 'subscription_fee' THEN t.amount_gbp ELSE 0 END ELSE 0 END) / (SELECT COUNT(*) FROM c), 2) AS revenue_per_signup FROM c LEFT JOIN transactions t ON t.user_id = c.user_id AND t.ts < date(c.signup_date, '+6 months')" },
        concepts: ['LTV', 'Revenue', 'Cohorts', 'Per-signup metrics']
      },
      {
        id: 'cr-m5',
        order: 5,
        type: 'mcq',
        title: 'CAC or CPA',
        title_tr: 'CAC mi CPA mi',
        description: 'The case gives you one number the data does not hold: **£1,440** of acquisition spend for the **48 users who signed up July–September 2025**. The acquisition in CPA is defined as a **first completed card payment within 30 days of signup**. What is the **CPA**?',
        description_tr: 'Vaka sana verinin tutmadığı bir sayı veriyor: **Temmuz–Eylül 2025\'te kayıt olan 48 kullanıcı** için **£1.440** edinme harcaması. CPA\'daki edinme, **kayıttan sonraki 30 gün içinde ilk tamamlanmış kart ödemesi** olarak tanımlı. **CPA** nedir?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_neobank',
        options: [
          { id: 'cr5a', text: '£30.00 — 1,440 over the 48 signups', text_tr: '£30,00 — 1.440, 48 kayda bölünmüş', value: '30.00' },
          { id: 'cr5b', text: '£49.66 — 1,440 over the 29 who paid by card within 30 days', text_tr: '£49,66 — 1.440, 30 gün içinde kartla ödeyen 29 kişiye bölünmüş', value: '49.66' },
          { id: 'cr5c', text: '£34.29 — 1,440 over the 42 who ever paid by card', text_tr: '£34,29 — 1.440, hiç kartla ödemiş 42 kişiye bölünmüş', value: '34.29' },
          { id: 'cr5d', text: '£65.45 — 1,440 over the 22 who generated revenue', text_tr: '£65,45 — 1.440, gelir üreten 22 kişiye bölünmüş', value: '65.45' }
        ],
        correctOptionId: 'cr5b',
        explanation: '£49.66. CPA divides spend by the action the case defines, and the window is part of the definition: 29 users paid by card within 30 days. £30.00 is CAC, spend per signup. £34.29 drops the 30-day window. Put it next to question 4: six months of revenue per signup is £3.85 against a CAC of £30.00, so six months recover about 13% of what a signup cost. That is the sentence the case round wants.',
        explanation_tr: '£49,66. CPA harcamayı vakanın tanımladığı eyleme böler ve pencere tanımın parçasıdır: 29 kullanıcı 30 gün içinde kartla ödedi. £30,00 CAC\'dir, kayıt başına harcama. £34,29 30 günlük pencereyi atar. 4. soruyla yan yana koy: kayıt başına altı aylık gelir £3,85, CAC £30,00; altı ay bir kaydın maliyetinin yaklaşık %13\'ünü geri getiriyor. Vaka turunun istediği cümle bu.',
        hints: [
          'CAC divides by signups; CPA divides by the action, inside its window',
          'Count users with a completed card_payment before signup_date + 30 days'
        ],
        hints_tr: [
          'CAC kayda böler; CPA eyleme, kendi penceresi içinde',
          'signup_date + 30 günden önce tamamlanmış card_payment\'ı olan kullanıcıları say'
        ],
        verify: { sql: "SELECT printf('%.2f', 1440.0 / COUNT(*)) AS cpa FROM users u WHERE u.signup_date >= '2025-07-01' AND u.signup_date < '2025-10-01' AND EXISTS (SELECT 1 FROM transactions t WHERE t.user_id = u.user_id AND t.type = 'card_payment' AND t.status = 'completed' AND t.ts < date(u.signup_date, '+30 day'))" },
        concepts: ['CPA', 'CAC', 'LTV', 'Acquisition window']
      },
      {
        id: 'cr-m6',
        order: 6,
        type: 'mcq',
        title: 'Spot the wrong denominator: a join that drops people',
        title_tr: 'Yanlış paydayı yakala: insanları düşüren bir join',
        description: 'The query below reports the **share of July–September 2025 signups who made a completed card payment within 30 days**. It returns **65.9**. What is the right number?',
        description_tr: 'Aşağıdaki sorgu **Temmuz–Eylül 2025 kayıtlarından 30 gün içinde tamamlanmış kart ödemesi yapanların payını** raporluyor. **65.9** döndürüyor. Doğru sayı nedir?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_neobank',
        codeSnippets: [
          {
            label: 'The query',
            label_tr: 'Sorgu',
            sql: "SELECT ROUND(100.0 * COUNT(DISTINCT CASE\n         WHEN t.type = 'card_payment' AND t.status = 'completed'\n          AND t.ts < date(u.signup_date, '+30 day')\n         THEN u.user_id END)\n       / COUNT(DISTINCT u.user_id), 1) AS activation_pct\nFROM users u\nJOIN transactions t ON t.user_id = u.user_id\nWHERE u.signup_date >= '2025-07-01'\n  AND u.signup_date < '2025-10-01';"
          }
        ],
        options: [
          { id: 'cr6a', text: '60.4% — 29 of 48', text_tr: '%60,4 — 48\'de 29', value: '60.4' },
          { id: 'cr6b', text: '65.9% — 29 of 44', text_tr: '%65,9 — 44\'te 29', value: '65.9' },
          { id: 'cr6c', text: '69.0% — 29 of 42', text_tr: '%69,0 — 42\'de 29', value: '69.0' },
          { id: 'cr6d', text: '91.7% — 44 of 48', text_tr: '%91,7 — 48\'de 44', value: '91.7' }
        ],
        correctOptionId: 'cr6a',
        explanation: '60.4%, 29 of 48. The inner JOIN keeps only users with at least one transaction row, so the 4 signups who never transacted fall out of COUNT(DISTINCT u.user_id) and the denominator becomes 44. A LEFT JOIN keeps them. 42 is the users who ever paid by card, and 44 of 48 is the share with any transaction at all; neither is the activation the query names.',
        explanation_tr: '%60,4, 48\'de 29. INNER JOIN yalnızca en az bir işlem satırı olan kullanıcıları tutar; hiç işlem yapmamış 4 kayıt COUNT(DISTINCT u.user_id)\'den düşer ve payda 44 olur. LEFT JOIN onları tutar. 42 hiç kartla ödemiş kullanıcılar; 48\'de 44 ise herhangi bir işlemi olanların payı; ikisi de sorgunun adını verdiği aktivasyon değil.',
        hints: [
          'Who is missing from users JOIN transactions?',
          'A signup with no transactions is still a signup: the denominator must keep them'
        ],
        hints_tr: [
          'users JOIN transactions\'tan kim eksik?',
          'İşlemi olmayan kayıt yine de kayıttır: payda onu tutmalı'
        ],
        verify: { sql: "SELECT ROUND(100.0 * COUNT(DISTINCT CASE WHEN t.type = 'card_payment' AND t.status = 'completed' AND t.ts < date(u.signup_date, '+30 day') THEN u.user_id END) / COUNT(DISTINCT u.user_id), 1) AS activation_pct FROM users u LEFT JOIN transactions t ON t.user_id = u.user_id WHERE u.signup_date >= '2025-07-01' AND u.signup_date < '2025-10-01'" },
        concepts: ['Denominators', 'LEFT JOIN', 'Activation']
      },
      {
        id: 'cr-m7',
        order: 7,
        type: 'mcq',
        title: 'Label the fraud before you rate it',
        title_tr: 'Oranlamadan önce fraud\'u etiketle',
        description: 'Risk asks for **April 2026\'s fraud rate**: fraud chargebacks per transaction, by the month of the **transaction**. **chargebacks.reason_code** is one of fraud_card_present, fraud_card_not_present, duplicate_charge, item_not_as_described, service_not_received. Every chargeback on April transactions has arrived. What is the rate?',
        description_tr: 'Risk ekibi **Nisan 2026 fraud oranını** istiyor: **işlemin** ayına göre, işlem başına fraud chargeback. **chargebacks.reason_code** şunlardan biri: fraud_card_present, fraud_card_not_present, duplicate_charge, item_not_as_described, service_not_received. Nisan işlemlerine ait her chargeback gelmiş durumda. Oran nedir?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_fraud',
        options: [
          { id: 'cr7a', text: '3.49% — all 39 chargebacks on April transactions over 1,119 transactions', text_tr: '%3,49 — Nisan işlemlerindeki 39 chargeback\'in hepsi, 1.119 işleme bölünmüş', value: '3.49' },
          { id: 'cr7b', text: '11.0% — 22 fraud chargebacks over the 200 accounts that transacted', text_tr: '%11,0 — 22 fraud chargeback, işlem yapan 200 hesaba bölünmüş', value: '11.0' },
          { id: 'cr7c', text: '1.97% — 22 fraud-coded chargebacks over 1,119 April transactions', text_tr: '%1,97 — fraud kodlu 22 chargeback, 1.119 Nisan işlemine bölünmüş', value: '1.97' },
          { id: 'cr7d', text: '2.66% — the value of fraud-charged-back transactions over April\'s transaction value', text_tr: '%2,66 — fraud chargeback\'li işlemlerin tutarı, Nisan işlem tutarına bölünmüş', value: '2.66' }
        ],
        correctOptionId: 'cr7c',
        explanation: '1.97%. A chargeback is a dispute, not a fraud label: duplicate charges and goods not as described are disputes with a real cardholder, so counting all 39 gives a dispute rate. Per transaction means the 1,119 transactions are the denominator, not the 200 accounts. 2.66% is a rate by value, a real metric but a different one; ask which the team means before you pick.',
        explanation_tr: '%1,97. Chargeback bir itirazdır, fraud etiketi değil: çift çekim ve tarif edildiği gibi gelmeyen ürün gerçek bir kart sahibinin itirazlarıdır; 39\'un hepsini saymak itiraz oranını verir. İşlem başına demek payda 200 hesap değil 1.119 işlem demek. %2,66 tutara göre oran; gerçek bir metrik ama başka bir metrik; seçmeden önce ekibin hangisini kastettiğini sor.',
        hints: [
          'Which reason codes are fraud, and which are disputes?',
          'Per transaction: the denominator is April\'s transactions'
        ],
        hints_tr: [
          'Hangi reason code\'lar fraud, hangileri itiraz?',
          'İşlem başına: payda Nisan işlemleri'
        ],
        verify: { sql: "SELECT ROUND(100.0 * COUNT(c.chargeback_id) / COUNT(*), 2) AS fraud_rate_pct FROM transactions t LEFT JOIN chargebacks c ON c.txn_id = t.txn_id AND c.reason_code IN ('fraud_card_present', 'fraud_card_not_present') WHERE t.txn_at >= '2026-04-01' AND t.txn_at < '2026-05-01'" },
        concepts: ['Fraud Rates', 'Labelling', 'Denominators']
      },
      {
        id: 'cr-m8',
        order: 8,
        type: 'mcq',
        title: 'The rate that is not finished yet',
        title_tr: 'Henüz bitmemiş oran',
        description: 'On the morning of **1 May 2026** you ran the April fraud rate from the last question, counting only chargebacks **opened before 1 May**. How many of April\'s **22** fraud chargebacks were missing from that report?',
        description_tr: '**1 Mayıs 2026** sabahı önceki sorudaki Nisan fraud oranını, yalnızca **1 Mayıs\'tan önce açılmış** chargeback\'leri sayarak çalıştırdın. Nisan\'ın **22** fraud chargeback\'inden kaçı o raporda eksikti?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_fraud',
        options: [
          { id: 'cr8a', text: '22 — every one: chargebacks on a month are opened after it closes', text_tr: '22 — hepsi: bir ayın chargeback\'leri ay kapandıktan sonra açılır', value: '22' },
          { id: 'cr8b', text: '6 — opened in May, so the report read 1.43% against a final 1.97%', text_tr: '6 — Mayıs\'ta açıldı; rapor nihai %1,97\'ye karşı %1,43 okudu', value: '6' },
          { id: 'cr8c', text: '11 — every chargeback opened in May, disputes included', text_tr: '11 — Mayıs\'ta açılan her chargeback, itirazlar dahil', value: '11' },
          { id: 'cr8d', text: '16 — the fraud chargebacks opened before 1 May', text_tr: '16 — 1 Mayıs\'tan önce açılan fraud chargeback\'ler', value: '16' }
        ],
        correctOptionId: 'cr8b',
        explanation: '6. In this data a chargeback is opened up to 14 days after its transaction, so a transaction on 28 April can be disputed on 12 May. On 1 May the April rate read 1.43%; it settled at 1.97%. A rate built on a lagging label is provisional: report it with its as-of date, or wait until the slowest label has had time to arrive (here, two weeks after month end) before you call the month.',
        explanation_tr: '6. Bu veride bir chargeback işlemden en fazla 14 gün sonra açılıyor; 28 Nisan\'daki bir işleme 12 Mayıs\'ta itiraz edilebilir. 1 Mayıs\'ta Nisan oranı %1,43 okudu; %1,97\'de oturdu. Geç gelen bir etikete dayanan oran geçicidir: ya hangi tarih itibarıyla olduğunu yazarak raporla, ya da ayı kapatmadan önce en yavaş etiketin gelmesine zaman tanı (burada ay sonundan iki hafta).',
        hints: [
          'Compare chargebacks.opened_at with the transaction\'s txn_at',
          'Count April fraud chargebacks with opened_at on or after 1 May'
        ],
        hints_tr: [
          'chargebacks.opened_at\'i işlemin txn_at\'iyle karşılaştır',
          'opened_at\'i 1 Mayıs veya sonrası olan Nisan fraud chargeback\'lerini say'
        ],
        verify: { sql: "SELECT COUNT(*) AS missing FROM chargebacks c JOIN transactions t ON t.txn_id = c.txn_id WHERE t.txn_at >= '2026-04-01' AND t.txn_at < '2026-05-01' AND c.reason_code IN ('fraud_card_present', 'fraud_card_not_present') AND c.opened_at >= '2026-05-01'" },
        concepts: ['Fraud Rates', 'Label lag', 'As-of reporting']
      },
      {
        id: 'cr-m9',
        order: 9,
        type: 'mcq',
        title: 'Say it to someone who does not write SQL',
        title_tr: 'SQL yazmayan birine söyle',
        description: 'Your head of product does not write SQL and asks what the two retention numbers from question 3 mean. Which sentence is accurate and plain?',
        description_tr: 'Ürün liderin SQL yazmıyor ve 3. sorudaki iki retention sayısının ne anlama geldiğini soruyor. Hangi cümle doğru ve sade?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'finans_neobank',
        options: [
          { id: 'cr9a', text: 'Week-two retention is 26%, so about a quarter of new customers stick around.', text_tr: 'İkinci hafta retention %26, yani yeni müşterilerin yaklaşık dörtte biri kalıyor.', value: 'quarter' },
          { id: 'cr9b', text: '85% of new customers churned in their second week.', text_tr: 'Yeni müşterilerin %85\'i ikinci haftalarında churn etti.', value: 'churn' },
          { id: 'cr9c', text: 'Customers who make a first payment are 26% more likely to be retained, so pushing first payments will lift retention by a quarter.', text_tr: 'İlk ödemeyi yapan müşterilerin retained olma olasılığı %26 daha yüksek, yani ilk ödemeleri artırmak retention\'ı dörtte bir yükseltir.', value: 'causal' },
          { id: 'cr9d', text: 'Of the 87 people who joined from January to June, 13 (15%) used their account in their second week. Counting from each person\'s first payment instead, 18 of the 70 who made one (26%) were back the week after; the 17 who never made a payment are not in that second number.', text_tr: 'Ocak–Haziran arasında katılan 87 kişiden 13\'ü (%15) ikinci haftasında hesabını kullandı. Her kişinin ilk ödemesinden sayınca, ödeme yapan 70 kişiden 18\'i (%26) bir hafta sonra geri geldi; hiç ödeme yapmayan 17 kişi bu ikinci sayıda yok.', value: 'plain' }
        ],
        correctOptionId: 'cr9d',
        explanation: 'The last one. It gives each number its population and says who is left out, in words a reader can repeat. 26% alone hides the 17 who never started. Not using the account in week two is not churn: they may be back in week three. And 26% is a share of a filtered group, not a lift; nothing in the data says first payments cause retention.',
        explanation_tr: 'Sonuncusu. Her sayıya kendi popülasyonunu veriyor ve kimin dışarıda kaldığını okuyucunun tekrar edebileceği sözlerle söylüyor. Tek başına %26 hiç başlamayan 17 kişiyi gizler. İkinci hafta hesabı kullanmamak churn değildir: üçüncü hafta dönebilirler. %26 da filtrelenmiş bir grubun payı, bir artış değil; veride ilk ödemenin retention\'a yol açtığını söyleyen bir şey yok.',
        hints: [
          'A plain sentence still names who is counted',
          'Not active this week is not the same as gone'
        ],
        hints_tr: [
          'Sade bir cümle de kimin sayıldığını söyler',
          'Bu hafta aktif olmamak gitmiş olmakla aynı değil'
        ],
        verify: { sql: "WITH ui AS (SELECT user_id, date(ts) AS d FROM transactions WHERE status = 'completed' AND type IN ('card_payment', 'transfer_out', 'bill_payment', 'atm_withdrawal', 'fx_exchange')), c AS (SELECT u.user_id, u.signup_date, (SELECT MIN(d) FROM ui WHERE ui.user_id = u.user_id) AS first_d FROM users u WHERE u.signup_date >= '2026-01-01' AND u.signup_date < '2026-07-01') SELECT COUNT(*) AS cohort, COUNT(*) - COUNT(first_d) AS never_transacted FROM c" },
        concepts: ['Communicating results', 'Retention', 'Correlation vs causation']
      },
      // ---- Written SQL: the metric you just defined, on the same data.
      // No `explainApproach` here, on purpose (2026-11-22): the box stays
      // only where a live round grades the reasoning (ledger "Explain your
      // approach" — MISS); here the grading notes after submit carry it.
      {
        id: 'cr-q1',
        order: 10,
        title: 'Write the active rate from question 1',
        title_tr: '1. sorudaki aktif oranı yaz',
        description: 'Write the metric from question 1 as one query. Return **one row**: **active_users** (distinct users with a **completed** transaction of type card_payment, transfer_out, bill_payment, atm_withdrawal or fx_exchange in **August 2026**), **users** (everyone with **signup_date** on or before 31 August 2026) and **active_rate_pct** (active_users as a percentage of users, rounded to 1 decimal).',
        description_tr: '1. sorudaki metriği tek sorgu olarak yaz. **Tek satır** döndür: **active_users** (**Ağustos 2026**\'da card_payment, transfer_out, bill_payment, atm_withdrawal ya da fx_exchange tipinde **tamamlanmış** işlemi olan farklı kullanıcılar), **users** (**signup_date**\'i 31 Ağustos 2026 veya öncesi olan herkes) ve **active_rate_pct** (active_users\'ın users içindeki yüzdesi, 1 ondalık).',
        timeLimit: 10 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'finans_neobank',
        solution: "WITH active AS (SELECT COUNT(DISTINCT user_id) AS active_users FROM transactions WHERE status = 'completed' AND type IN ('card_payment', 'transfer_out', 'bill_payment', 'atm_withdrawal', 'fx_exchange') AND ts >= '2026-08-01' AND ts < '2026-09-01'), base AS (SELECT COUNT(*) AS users FROM users WHERE signup_date < '2026-09-01') SELECT active_users, users, ROUND(100.0 * active_users / users, 1) AS active_rate_pct FROM active, base",
        gradingNotes: 'Reference: 89 active users, 240 users, 37.1%. Graded on the row. Full marks need: COUNT(DISTINCT user_id), not COUNT(*); the type list, so plan fees and incoming transfers stay out; a half-open August range on ts (ts < \'2026-09-01\', because ts carries a time); the denominator counted from users, not from transactions; 100.0 so the division is not integer division. Two CTEs or two scalar subqueries both pass.',
        gradingNotes_tr: 'Referans: 89 aktif kullanıcı, 240 kullanıcı, %37,1. Satır üzerinden puanlanır. Tam puan için: COUNT(*) değil COUNT(DISTINCT user_id); plan ücretleri ve gelen transferler dışarıda kalsın diye tip listesi; ts üzerinde yarı açık Ağustos aralığı (ts saat taşıdığı için ts < \'2026-09-01\'); payda transactions\'tan değil users\'tan sayılır; bölme tam sayı bölmesi olmasın diye 100.0. İki CTE de iki skaler alt sorgu da geçer.',
        hints: [
          'Count the numerator and the denominator separately, each from its own table, then divide',
          'Multiply by 100.0 before dividing; ROUND(…, 1) at the end'
        ],
        hints_tr: [
          'Pay ve paydayı ayrı ayrı, her birini kendi tablosundan say, sonra böl',
          'Bölmeden önce 100.0 ile çarp; sonda ROUND(…, 1)'
        ],
        concepts: ['COUNT DISTINCT', 'CTE', 'Rates', 'Date Filter']
      },
      {
        id: 'cr-q2',
        order: 11,
        title: 'Fraud rate by transaction month',
        title_tr: 'İşlem ayına göre fraud oranı',
        description: 'For transactions in **March and April 2026**, return one row per **txn_month** (`YYYY-MM` from **txn_at**): **transactions**, **fraud_chargebacks** (chargebacks on those transactions with reason_code **fraud_card_present** or **fraud_card_not_present**) and **fraud_rate_pct** (fraud_chargebacks as a percentage of transactions, rounded to 2 decimals). Order by month. Expected: two rows.',
        description_tr: '**Mart ve Nisan 2026** işlemleri için her **txn_month** (**txn_at**\'ten `YYYY-MM`) başına bir satır döndür: **transactions**, **fraud_chargebacks** (bu işlemlerde reason_code\'u **fraud_card_present** veya **fraud_card_not_present** olan chargeback\'ler) ve **fraud_rate_pct** (fraud_chargebacks\'in transactions içindeki yüzdesi, 2 ondalık). Aya göre sırala. Beklenen: iki satır.',
        timeLimit: 10 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'finans_fraud',
        solution: "SELECT substr(t.txn_at, 1, 7) AS txn_month, COUNT(*) AS transactions, COUNT(c.chargeback_id) AS fraud_chargebacks, ROUND(100.0 * COUNT(c.chargeback_id) / COUNT(*), 2) AS fraud_rate_pct FROM transactions t LEFT JOIN chargebacks c ON c.txn_id = t.txn_id AND c.reason_code IN ('fraud_card_present', 'fraud_card_not_present') WHERE t.txn_at >= '2026-03-01' AND t.txn_at < '2026-05-01' GROUP BY txn_month ORDER BY txn_month",
        gradingNotes: 'Reference: 2026-03 → 960 transactions, 17 fraud chargebacks, 1.77%; 2026-04 → 1,119, 22, 1.97%. Graded on the rows. The trap: putting the reason_code filter in WHERE turns the LEFT JOIN into an inner one, and transactions drops to the 39 charged-back rows. Keep it in ON, or count with SUM(CASE …) over a LEFT JOIN of all chargebacks. Month comes from the transaction, never from opened_at. Each transaction has at most one chargeback here, so the join does not fan out; say that you checked.',
        gradingNotes_tr: 'Referans: 2026-03 → 960 işlem, 17 fraud chargeback, %1,77; 2026-04 → 1.119, 22, %1,97. Satırlar üzerinden puanlanır. Tuzak: reason_code filtresini WHERE\'e koymak LEFT JOIN\'i inner\'a çevirir ve transactions chargeback\'li 39 satıra düşer. Filtreyi ON\'da tut ya da tüm chargeback\'lerin LEFT JOIN\'i üzerinde SUM(CASE …) ile say. Ay işlemden gelir, asla opened_at\'ten değil. Burada her işlemin en fazla bir chargeback\'i var, yani join çoğaltmaz; kontrol ettiğini söyle.',
        hints: [
          'Every transaction stays in the denominator, charged back or not: LEFT JOIN chargebacks',
          'A filter on the right table of a LEFT JOIN belongs in ON, not in WHERE'
        ],
        hints_tr: [
          'Chargeback\'li olsun olmasın her işlem paydada kalır: LEFT JOIN chargebacks',
          'LEFT JOIN\'in sağ tablosundaki filtre WHERE\'e değil ON\'a aittir'
        ],
        concepts: ['LEFT JOIN', 'Conditional Aggregation', 'Fraud Rates', 'GROUP BY']
      },
      {
        id: 'cr-q3',
        order: 12,
        title: 'Retention from signup and from first transaction, in one query',
        title_tr: 'Kayıttan ve ilk işlemden retention, tek sorguda',
        description: 'Write question 3 as SQL. Cohort: users with **signup_date** in **January–June 2026**. Activity: **completed** transactions of type card_payment, transfer_out, bill_payment, atm_withdrawal or fx_exchange, compared by **date(ts)**. Return **one row**: **cohort_users**, **retained_from_signup** (activity on days 7–13 after signup_date), **first_txn_users** (cohort users with any activity) and **retained_from_first** (activity on days 7–13 after their first activity date).',
        description_tr: '3. soruyu SQL olarak yaz. Kohort: **signup_date**\'i **Ocak–Haziran 2026** olan kullanıcılar. Aktivite: card_payment, transfer_out, bill_payment, atm_withdrawal ya da fx_exchange tipinde **tamamlanmış** işlemler, **date(ts)** ile karşılaştırılır. **Tek satır** döndür: **cohort_users**, **retained_from_signup** (signup_date\'ten sonraki 7.–13. günlerde aktivite), **first_txn_users** (aktivitesi olan kohort kullanıcıları) ve **retained_from_first** (ilk aktivite tarihinden sonraki 7.–13. günlerde aktivite).',
        timeLimit: 13 * 60,
        difficulty: 'Hard',
        points: 24,
        dataset: 'finans_neobank',
        solution: "WITH activity AS (SELECT DISTINCT user_id, date(ts) AS d FROM transactions WHERE status = 'completed' AND type IN ('card_payment', 'transfer_out', 'bill_payment', 'atm_withdrawal', 'fx_exchange')), cohort AS (SELECT u.user_id, u.signup_date, MIN(a.d) AS first_d FROM users u LEFT JOIN activity a ON a.user_id = u.user_id WHERE u.signup_date >= '2026-01-01' AND u.signup_date < '2026-07-01' GROUP BY u.user_id, u.signup_date) SELECT COUNT(*) AS cohort_users, SUM(EXISTS (SELECT 1 FROM activity a WHERE a.user_id = c.user_id AND a.d BETWEEN date(c.signup_date, '+7 day') AND date(c.signup_date, '+13 day'))) AS retained_from_signup, COUNT(first_d) AS first_txn_users, SUM(first_d IS NOT NULL AND EXISTS (SELECT 1 FROM activity a WHERE a.user_id = c.user_id AND a.d BETWEEN date(c.first_d, '+7 day') AND date(c.first_d, '+13 day'))) AS retained_from_first FROM cohort c",
        gradingNotes: 'Reference: 87, 13, 70, 18. Graded on the row. Full marks need: the cohort from users with a LEFT JOIN, so the 17 with no activity stay in cohort_users; MIN(date) per user as day zero; date(ts) on both sides of the window, because ts carries a time and \'2026-03-10 14:00\' is not BETWEEN two bare dates the way you expect; days 7 to 13 inclusive. EXISTS, a join with COUNT(DISTINCT), or MAX(CASE …) per user all pass. In the follow-up, say the second number leaves out the 17.',
        gradingNotes_tr: 'Referans: 87, 13, 70, 18. Satır üzerinden puanlanır. Tam puan için: kohort users\'tan LEFT JOIN ile, aktivitesi olmayan 17 kişi cohort_users\'ta kalsın; sıfırıncı gün olarak kullanıcı başına MIN(date); pencerenin iki tarafında da date(ts), çünkü ts saat taşır ve \'2026-03-10 14:00\' iki çıplak tarih arasında beklediğin gibi BETWEEN olmaz; 7. ile 13. gün dahil. EXISTS, COUNT(DISTINCT) ile join ya da kullanıcı başına MAX(CASE …) hepsi geçer. Takip sorusunda ikinci sayının 17 kişiyi dışarıda bıraktığını söyle.',
        hints: [
          'One CTE of activity days per user, one CTE of the cohort with MIN(activity day) as first_d',
          'Count each window with EXISTS against the activity CTE; first_d IS NULL means no first transaction'
        ],
        hints_tr: [
          'Kullanıcı başına aktivite günleri için bir CTE, MIN(aktivite günü) first_d olarak kohort için bir CTE',
          'Her pencereyi aktivite CTE\'sine karşı EXISTS ile say; first_d IS NULL ilk işlem yok demek'
        ],
        concepts: ['CTE', 'Retention', 'Date Functions', 'EXISTS', 'LEFT JOIN']
      }
    ],
    passingScore: 60
  },
  {
    // ====== BIE SCREEN: PYTHON CLEANING & DASHBOARD CASE (2026-12-20) ======
    // Mission part 1 (docs/plans/mission-widening-python-dashboard-2026-12-16.md,
    // option c). The non-SQL parts a member reported from a business
    // intelligence engineer screen (docs/reads/amazon-bie-candidate-report-2026-12-15.md,
    // name withheld): a list cleaned in Python without pandas, and a
    // late-deliveries dashboard for an operations manager. Paraphrased; one
    // report, so no frequency claim and no company's format: a practice
    // screen with our own length and count. Company 'General'.
    //
    // Same engine as every other mock: eight multiple-choice items and two
    // written SQL items, no new question type and no Python runtime. Python
    // items are reading items; every output an option or an explanation
    // states is produced by running the snippet under python3 in
    // tests/bie-screen.test.js. Every number on the dashboard items comes from
    // ecommerce.order_events (challenge 380's log) by a query in the same
    // test. One input is a given the case states, not data: the 72-hour
    // delivery SLA.
    //
    // Free tier: `freeQuestionCount: 3` (one Python, one dashboard, one SQL),
    // then the Pro modal, reason 'bie_screen' (`previewReason`, read by
    // previewEndReason in src/utils/case-round.js). App only (`appOnly`): the
    // page generators leave it out, so no page promises more than SQL.
    id: 'bie-python-dashboard',
    title: 'BIE Screen: Python Cleaning & Dashboard Case',
    company: 'General',
    role: 'Business Intelligence Engineer / Data Analyst',
    difficulty: 'Medium',
    totalTime: 40 * 60, // 8 multiple choice × 3 min + written SQL 7 + 9 min
    questionsCount: 10,
    isFree: false,
    freeQuestionCount: 3,
    previewReason: 'bie_screen',
    appOnly: true,
    description: 'A practice screen for business intelligence engineer and analyst roles: our length and count, not any company\'s format. It covers the parts beside the SQL that a member reported from one such screen: clean a list in plain Python (no pandas) and read what a snippet returns, then a late-deliveries dashboard for an operations manager: define the KPI, pick the chart, find why a number is wrong, then write its SQL. Every number comes from an order event log; every Python output was run. The first 3 are free.',
    title_tr: 'BIE Elemesi: Python Temizliği ve Dashboard Vakası',
    description_tr: 'Business intelligence engineer ve analist rolleri için bir pratik eleme: süre ve soru sayısı bizim, hiçbir şirketin formatı değil. Bir üyemizin böyle bir elemeden aktardığı, SQL\'in yanındaki kısımları kapsar: düz Python\'la (pandas olmadan) bir listeyi temizle ve bir kodun ne döndürdüğünü oku, sonra bir operasyon yöneticisi için geç teslimat dashboard\'u: KPI\'ı tanımla, grafiği seç, bir sayının neden yanlış olduğunu bul, sonra SQL\'ini yaz. Her sayı bir sipariş olay kaydından gelir; her Python çıktısı çalıştırıldı. İlk 3 ücretsiz.',
    role_tr: 'Business Intelligence Engineer / Data Analyst',
    skills: ['Python Lists', 'Data Cleaning', 'Dashboard Design', 'Metric Definition', 'Conditional Aggregation', 'CTEs', 'Date Functions'],
    questions: [
      // ---- Free: the first three (freeQuestionCount).
      {
        id: 'bie-p1',
        order: 1,
        type: 'mcq',
        title: 'Clean a list in plain Python',
        title_tr: 'Düz Python\'la bir liste temizle',
        description: 'No pandas. Take the list below and **remove None and blank strings, then zeros, then repeats, keeping the order the values first appear in**. Which function returns the right list?',
        description_tr: 'Pandas yok. Aşağıdaki listeden **None\'ları ve boş string\'leri, sonra sıfırları, sonra tekrarları çıkar; değerlerin ilk göründüğü sırayı koru**. Hangi fonksiyon doğru listeyi döndürür?',
        timeLimit: 3 * 60,
        difficulty: 'Easy',
        points: 8,
        dataset: 'ecommerce',
        codeSnippets: [
          { label: 'The list', label_tr: 'Liste', lang: 'python', code: "raw = [4, None, 0, '', 7, 4, 0, ' ', 9, None, 7, 2]" },
          { label: 'Function A', label_tr: 'A fonksiyonu', lang: 'python', code: "def clean(raw):\n    return sorted(set(x for x in raw if x not in (None, '', ' ', 0)))" },
          { label: 'Function B', label_tr: 'B fonksiyonu', lang: 'python', code: "def clean(raw):\n    return [x for x in raw if x]" },
          { label: 'Function C', label_tr: 'C fonksiyonu', lang: 'python', code: "def clean(raw):\n    out, seen = [], set()\n    for x in raw:\n        if x is None or str(x).strip() == '' or x == 0:\n            continue\n        if x not in seen:\n            seen.add(x)\n            out.append(x)\n    return out" },
          { label: 'Function D', label_tr: 'D fonksiyonu', lang: 'python', code: "def clean(raw):\n    return list(dict.fromkeys(x for x in raw if x is not None and x != ''))" }
        ],
        options: [
          { id: 'bp1a', text: 'Function A', text_tr: 'A fonksiyonu', value: 'A' },
          { id: 'bp1b', text: 'Function B', text_tr: 'B fonksiyonu', value: 'B' },
          { id: 'bp1c', text: 'Function C', text_tr: 'C fonksiyonu', value: 'C' },
          { id: 'bp1d', text: 'Function D', text_tr: 'D fonksiyonu', value: 'D' }
        ],
        correctOptionId: 'bp1c',
        explanation: 'C returns [4, 7, 9, 2]. It drops None, anything that is blank after strip(), and zeros, then keeps a value only the first time it is seen, so the order holds. A returns [2, 4, 7, 9]: right values, but set() and sorted() lose the order. B returns [4, 7, 4, \' \', 9, 7, 2]: truthiness drops None, 0 and \'\', but a space is truthy and repeats stay. D returns [4, 0, 7, \' \', 9, 2]: dict.fromkeys keeps the order and removes repeats, but nothing removes the zeros or the space.',
        explanation_tr: 'C [4, 7, 9, 2] döndürür. None\'ı, strip() sonrası boş kalan her şeyi ve sıfırları atar, sonra bir değeri yalnızca ilk görüşte tutar; sıra korunur. A [2, 4, 7, 9] döndürür: değerler doğru ama set() ve sorted() sırayı kaybeder. B [4, 7, 4, \' \', 9, 7, 2] döndürür: doğruluk testi None, 0 ve \'\'yi atar ama boşluk karakteri doğru sayılır ve tekrarlar kalır. D [4, 0, 7, \' \', 9, 2] döndürür: dict.fromkeys sırayı korur ve tekrarları atar ama sıfırları ve boşluğu kimse atmıyor.',
        hints: [
          'Check each rule separately: is a space a blank? Is the order kept?',
          'A set remembers what you have seen; a list keeps the order'
        ],
        hints_tr: [
          'Her kuralı ayrı kontrol et: boşluk karakteri boş mu? Sıra korunuyor mu?',
          'Set gördüğünü hatırlar; liste sırayı tutar'
        ],
        verify: { python: 'clean(raw)' },
        concepts: ['Python Lists', 'Data Cleaning', 'Order-preserving dedupe']
      },
      {
        id: 'bie-d1',
        order: 2,
        type: 'mcq',
        title: 'Define the late-delivery KPI',
        title_tr: 'Geç teslimat KPI\'ını tanımla',
        description: 'A delivery-operations manager wants one tile: **the share of delivered orders that arrived late**. The case gives the SLA: **an order is late when it is delivered more than 72 hours after its first shipped scan**. The log is **order_events** (orders 29–38). The carrier writes some events capitalised (Shipped, Delivered), and some orders carry a repeated shipped scan. Which number belongs on the tile?',
        description_tr: 'Bir teslimat operasyon yöneticisi tek bir kutu istiyor: **teslim edilen siparişlerin geç gelen payı**. Vaka SLA\'yı veriyor: **bir sipariş, ilk shipped taramasından 72 saatten fazla sonra teslim edildiyse geçtir**. Kayıt **order_events** (29–38 arası siparişler). Kargo firması bazı olayları büyük harfle yazıyor (Shipped, Delivered) ve bazı siparişlerde tekrarlanan bir shipped taraması var. Kutuya hangi sayı girer?',
        timeLimit: 3 * 60,
        difficulty: 'Easy',
        points: 8,
        dataset: 'ecommerce',
        options: [
          { id: 'bd1a', text: '4 of 7 = 57.1%: late against the first shipped scan, over the orders delivered, matched in any case', text_tr: '7\'de 4 = %57,1: ilk shipped taramasına göre geç, teslim edilen siparişlere bölünmüş, büyük-küçük harf fark etmeden', value: '4|7|57.1' },
          { id: 'bd1b', text: '2 of 7 = 28.6%: late against the latest shipped scan, over the orders delivered', text_tr: '7\'de 2 = %28,6: son shipped taramasına göre geç, teslim edilen siparişlere bölünmüş', value: '2|7|28.6' },
          { id: 'bd1c', text: '3 of 4 = 75.0%: only events written exactly \'shipped\' and \'delivered\'', text_tr: '4\'te 3 = %75,0: yalnızca tam olarak \'shipped\' ve \'delivered\' yazılan olaylar', value: '3|4|75.0' },
          { id: 'bd1d', text: '4 of 10 = 40.0%: late against the first shipped scan, over every order in the log', text_tr: '10\'da 4 = %40,0: ilk shipped taramasına göre geç, kayıttaki her siparişe bölünmüş', value: '4|10|40.0' }
        ],
        correctOptionId: 'bd1a',
        explanation: '4 of 7, 57.1%. The SLA clock starts at the first shipped scan, so a repeated scan hours later must not restart it: taking the latest scan moves orders 33 and 35 under 72 hours and reads 2 of 7. The carrier\'s capitalised rows are the same events: an exact match on \'shipped\' and \'delivered\' keeps 4 orders and reads 3 of 4. The denominator is the orders that were delivered: a pending, a cancelled and an in-transit order cannot be late yet, and dividing by all 10 reads 4 of 10. Put the in-transit orders on their own tile.',
        explanation_tr: '7\'de 4, %57,1. SLA saati ilk shipped taramasında başlar; saatler sonra gelen tekrar tarama onu yeniden başlatmamalı: son taramayı almak 33 ve 35 numaralı siparişleri 72 saatin altına çeker ve 7\'de 2 okur. Kargonun büyük harfli satırları aynı olaylardır: \'shipped\' ve \'delivered\' için birebir eşleşme 4 sipariş tutar ve 4\'te 3 okur. Payda teslim edilen siparişlerdir: bekleyen, iptal edilen ve yolda olan bir sipariş henüz geç olamaz; 10\'un hepsine bölmek 10\'da 4 okur. Yoldaki siparişleri kendi kutularına koy.',
        hints: [
          'When does the SLA clock start, and what happens to it on a second scan?',
          'Which orders could be late at all?'
        ],
        hints_tr: [
          'SLA saati ne zaman başlar ve ikinci taramada ona ne olur?',
          'Hangi siparişler geç olabilir ki?'
        ],
        verify: { sql: "WITH s AS (SELECT order_id, MIN(event_at) AS shipped_at FROM order_events WHERE lower(event) = 'shipped' GROUP BY order_id), d AS (SELECT order_id, MIN(event_at) AS delivered_at FROM order_events WHERE lower(event) = 'delivered' GROUP BY order_id), t AS (SELECT (julianday(d.delivered_at) - julianday(s.shipped_at)) * 24 AS h FROM d JOIN s ON s.order_id = d.order_id) SELECT SUM(h > 72) AS late, COUNT(*) AS delivered, printf('%.1f', ROUND(100.0 * SUM(h > 72) / COUNT(*), 1)) AS pct FROM t" },
        concepts: ['Metric Definition', 'Denominator', 'SLA', 'Event Logs']
      },
      {
        id: 'bie-q1',
        order: 3,
        title: 'The dashboard\'s base table: hours to deliver per order',
        title_tr: 'Dashboard\'un temel tablosu: sipariş başına teslim saati',
        description: 'From **order_events**, return one row per **delivered** order: **order_id**, **shipped_at** (the order\'s **first** shipped scan), **delivered_at** (its delivered scan), and **hours_to_deliver** (hours from shipped_at to delivered_at, rounded to 1 decimal). Match the event names in **any case** (the carrier writes Shipped and Delivered). Order by **order_id**.',
        description_tr: '**order_events**\'ten **teslim edilen** her sipariş için bir satır döndür: **order_id**, **shipped_at** (siparişin **ilk** shipped taraması), **delivered_at** (delivered taraması) ve **hours_to_deliver** (shipped_at\'ten delivered_at\'e saat, 1 ondalık). Olay adlarını **büyük-küçük harf fark etmeden** eşle (kargo Shipped ve Delivered yazıyor). **order_id**\'ye göre sırala.',
        timeLimit: 7 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'ecommerce',
        solution: "WITH shipped AS (SELECT order_id, MIN(event_at) AS shipped_at FROM order_events WHERE lower(event) = 'shipped' GROUP BY order_id), delivered AS (SELECT order_id, MIN(event_at) AS delivered_at FROM order_events WHERE lower(event) = 'delivered' GROUP BY order_id) SELECT d.order_id, s.shipped_at, d.delivered_at, ROUND((julianday(d.delivered_at) - julianday(s.shipped_at)) * 24, 1) AS hours_to_deliver FROM delivered d JOIN shipped s ON s.order_id = d.order_id ORDER BY d.order_id",
        gradingNotes: 'Reference: 7 rows, orders 30, 31, 32, 33, 35, 36 and 38, hours 42.4, 70.7, 64.6, 72.5, 77.2, 74.4 and 78.2. Graded on the rows. Full marks need: lower(event) (or an IN list of both spellings) on both events, so 31, 32 and 35 stay in; MIN(event_at) for the shipped scan, so 33 and 35 start at their first scan (their latest scan gives 66.8 and 68.6); times read from event_at, not event_id (order 38\'s delivered row has the lower event_id); julianday difference × 24. A pivot with MIN(CASE …) per order passes too.',
        gradingNotes_tr: 'Referans: 7 satır, 30, 31, 32, 33, 35, 36 ve 38 numaralı siparişler, saatler 42.4, 70.7, 64.6, 72.5, 77.2, 74.4 ve 78.2. Satırlar üzerinden puanlanır. Tam puan için: iki olayda da lower(event) (ya da iki yazımın IN listesi), böylece 31, 32 ve 35 kalır; shipped taraması için MIN(event_at), böylece 33 ve 35 ilk taramalarından başlar (son taramaları 66.8 ve 68.6 verir); zamanlar event_id\'den değil event_at\'ten okunur (38\'in delivered satırının event_id\'si daha küçük); julianday farkı × 24. Sipariş başına MIN(CASE …) ile bir pivot da geçer.',
        hints: [
          'One CTE per event: the first shipped time and the delivered time per order',
          '(julianday(b) - julianday(a)) * 24 is hours between two timestamps'
        ],
        hints_tr: [
          'Her olay için bir CTE: sipariş başına ilk shipped zamanı ve delivered zamanı',
          '(julianday(b) - julianday(a)) * 24 iki zaman damgası arasındaki saattir'
        ],
        concepts: ['CTE', 'Event Logs', 'Date Functions', 'Case-insensitive match']
      },
      // ---- Pro: the rest of the screen.
      {
        id: 'bie-p2',
        order: 4,
        type: 'mcq',
        title: 'Values from a CSV arrive as strings',
        title_tr: 'CSV\'den gelen değerler string\'dir',
        description: 'The same rules, but the values were read from a CSV file, so each one is a string or None. What does **clean(raw)** return?',
        description_tr: 'Aynı kurallar, ama değerler bir CSV dosyasından okundu; her biri string ya da None. **clean(raw)** ne döndürür?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'ecommerce',
        codeSnippets: [
          { label: 'The code', label_tr: 'Kod', lang: 'python', code: "raw = ['12', '', '0', None, '12', ' 7', '7', 'n/a', '3']\n\ndef clean(raw):\n    out = []\n    for x in raw:\n        if x is None:\n            continue\n        x = x.strip()\n        if not x.isdigit():\n            continue\n        n = int(x)\n        if n == 0 or n in out:\n            continue\n        out.append(n)\n    return out" }
        ],
        options: [
          { id: 'bp2a', text: '[12, 7, 3]', text_tr: '[12, 7, 3]', value: '[12, 7, 3]' },
          { id: 'bp2b', text: '[12, 0, 7, 3]', text_tr: '[12, 0, 7, 3]', value: '[12, 0, 7, 3]' },
          { id: 'bp2c', text: '[12, 12, 7, 7, 3]', text_tr: '[12, 12, 7, 7, 3]', value: '[12, 12, 7, 7, 3]' },
          { id: 'bp2d', text: "['12', '7', '3']", text_tr: "['12', '7', '3']", value: "['12', '7', '3']" }
        ],
        correctOptionId: 'bp2a',
        explanation: '[12, 7, 3]. strip() turns \' 7\' into \'7\', isdigit() drops \'\' and \'n/a\', int() makes \'12\' and 12 one value, and the zero check and the membership check run on the number. Drop the zero check and you get [12, 0, 7, 3]; drop the membership check and you get [12, 12, 7, 7, 3]; skip int() and you return strings, [\'12\', \'7\', \'3\'], which a sum or a sort will treat as text.',
        explanation_tr: '[12, 7, 3]. strip() \' 7\'yi \'7\' yapar, isdigit() \'\' ve \'n/a\'yı atar, int() \'12\' ile 12\'yi tek değer yapar; sıfır kontrolü ve üyelik kontrolü sayı üzerinde çalışır. Sıfır kontrolünü çıkarırsan [12, 0, 7, 3]; üyelik kontrolünü çıkarırsan [12, 12, 7, 7, 3]; int()\'i atlarsan string döner, [\'12\', \'7\', \'3\'], ve toplama ya da sıralama onları metin olarak ele alır.',
        hints: [
          'Follow \' 7\' and \'0\' through each line',
          'A membership check on numbers needs numbers in the list'
        ],
        hints_tr: [
          '\' 7\' ve \'0\'ı her satırda takip et',
          'Sayılar üzerinde üyelik kontrolü listede sayı olmasını ister'
        ],
        verify: { python: 'clean(raw)' },
        concepts: ['Python Strings', 'Type Conversion', 'Data Cleaning']
      },
      {
        id: 'bie-d2',
        order: 5,
        type: 'mcq',
        title: 'Pick the chart for the manager\'s question',
        title_tr: 'Yöneticinin sorusu için grafiği seç',
        description: 'The manager asks: **"Is late delivery getting worse week over week, and on how many orders?"** Which view answers that question?',
        description_tr: 'Yönetici soruyor: **"Geç teslimat haftadan haftaya kötüleşiyor mu, ve kaç sipariş üzerinde?"** Hangi görünüm bu soruyu cevaplar?',
        timeLimit: 3 * 60,
        difficulty: 'Easy',
        points: 8,
        dataset: 'ecommerce',
        options: [
          { id: 'bd2a', text: 'A line of the weekly late rate, with the weekly count of delivered orders beside it', text_tr: 'Haftalık geç oranının çizgisi, yanında haftalık teslim edilen sipariş sayısı', value: 'trend' },
          { id: 'bd2b', text: 'A pie of late and on-time orders for the whole period', text_tr: 'Tüm dönem için geç ve zamanında siparişlerin pastası', value: 'pie' },
          { id: 'bd2c', text: 'A stacked bar of late orders by country for the whole period', text_tr: 'Tüm dönem için ülkeye göre geç siparişlerin yığılmış çubuğu', value: 'country' },
          { id: 'bd2d', text: 'One tile with the late rate for the whole period', text_tr: 'Tüm dönem için geç oranını gösteren tek kutu', value: 'tile' }
        ],
        correctOptionId: 'bd2a',
        explanation: 'The line with the volume beside it. "Getting worse" is a change over time, so the x-axis is the week; "on how many orders" is the denominator, because a rate that doubles on a week of three deliveries is not the same news as one that doubles on three hundred. A pie and a single tile have no time in them. A bar by country answers where, not whether it is getting worse.',
        explanation_tr: 'Yanında hacmi olan çizgi. "Kötüleşiyor mu" zaman içinde bir değişimdir, yani x ekseni haftadır; "kaç sipariş üzerinde" paydadır, çünkü üç teslimatlık bir haftada iki katına çıkan oran, üç yüzlükte iki katına çıkanla aynı haber değildir. Pastada ve tek kutuda zaman yok. Ülkeye göre çubuk nerede sorusunu cevaplar, kötüleşip kötüleşmediğini değil.',
        hints: [
          'Which words in the question name time, and which name volume?',
          'A rate without its denominator hides small weeks'
        ],
        hints_tr: [
          'Sorudaki hangi kelimeler zamanı, hangileri hacmi anlatıyor?',
          'Paydası olmayan bir oran küçük haftaları gizler'
        ],
        verify: { statesNoNumber: true },
        concepts: ['Dashboard Design', 'Chart Choice', 'Rates and Volume']
      },
      {
        id: 'bie-p3',
        order: 6,
        type: 'mcq',
        title: 'Dedupe the carrier\'s statuses, keep the order',
        title_tr: 'Kargonun durumlarını tekilleştir, sırayı koru',
        description: 'One order\'s scans, in the order they arrived. The goal is each status once, in lower case, **in the order it first appeared**. What does this code return?',
        description_tr: 'Bir siparişin taramaları, geliş sırasıyla. Amaç her durumu bir kez, küçük harfle, **ilk göründüğü sırayla** almak. Bu kod ne döndürür?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'ecommerce',
        codeSnippets: [
          { label: 'The code', label_tr: 'Kod', lang: 'python', code: "scans = ['payment', 'shipped', 'Shipped', 'delivered', 'Delivered', 'shipped']\n\npos = {s.lower(): i for i, s in enumerate(scans)}\nresult = sorted(pos, key=pos.get)" }
        ],
        options: [
          { id: 'bp3a', text: "['payment', 'delivered', 'shipped']", text_tr: "['payment', 'delivered', 'shipped']", value: "['payment', 'delivered', 'shipped']" },
          { id: 'bp3b', text: "['payment', 'shipped', 'delivered']", text_tr: "['payment', 'shipped', 'delivered']", value: "['payment', 'shipped', 'delivered']" },
          { id: 'bp3c', text: "['payment', 'shipped', 'Shipped', 'delivered', 'Delivered']", text_tr: "['payment', 'shipped', 'Shipped', 'delivered', 'Delivered']", value: "['payment', 'shipped', 'Shipped', 'delivered', 'Delivered']" },
          { id: 'bp3d', text: "['delivered', 'payment', 'shipped']", text_tr: "['delivered', 'payment', 'shipped']", value: "['delivered', 'payment', 'shipped']" }
        ],
        correctOptionId: 'bp3a',
        explanation: '[\'payment\', \'delivered\', \'shipped\']. A dict comprehension writes each key again every time it repeats, so pos keeps the LAST position of each status: shipped ends at 5, after delivered at 4, and sorting by position puts it last. The order the goal asks for, [\'payment\', \'shipped\', \'delivered\'], comes from list(dict.fromkeys(s.lower() for s in scans)), which keeps the first. Without lower() the capitalised scans stay as their own values; sorted(set(…)) gives the alphabet, not the order.',
        explanation_tr: '[\'payment\', \'delivered\', \'shipped\']. Dict comprehension her tekrarda anahtarı yeniden yazar; pos her durumun SON konumunu tutar: shipped 5\'te, 4\'teki delivered\'dan sonra biter ve konuma göre sıralamak onu sona koyar. Amacın istediği sıra, [\'payment\', \'shipped\', \'delivered\'], ilkini tutan list(dict.fromkeys(s.lower() for s in scans))\'ten gelir. lower() olmadan büyük harfli taramalar ayrı değer olarak kalır; sorted(set(…)) sırayı değil alfabeyi verir.',
        hints: [
          'What happens to a dict key that is written twice?',
          'Track the value of pos[\'shipped\'] through the loop'
        ],
        hints_tr: [
          'İki kez yazılan bir dict anahtarına ne olur?',
          'Döngü boyunca pos[\'shipped\'] değerini takip et'
        ],
        verify: { python: 'result' },
        concepts: ['Python Dicts', 'Order-preserving dedupe', 'Event Logs']
      },
      {
        id: 'bie-d3',
        order: 7,
        type: 'mcq',
        title: 'A number someone says is wrong',
        title_tr: 'Birinin yanlış dediği bir sayı',
        description: 'The live tile reads **28.6% late (2 of 7 delivered)**. The operations team counted **4 late** by hand from the same log, using the 72-hour SLA from the first shipped scan. What explains the gap?',
        description_tr: 'Canlı kutu **%28,6 geç (7 teslimattan 2)** okuyor. Operasyon ekibi aynı kayıttan, ilk shipped taramasından 72 saatlik SLA\'yla elle **4 geç** saydı. Farkı ne açıklar?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'ecommerce',
        options: [
          { id: 'bd3a', text: 'The tile takes each order\'s latest shipped scan; orders 33 and 35 were scanned twice, and from the second scan they arrive inside 72 hours', text_tr: 'Kutu her siparişin son shipped taramasını alıyor; 33 ve 35 numaralı siparişler iki kez tarandı ve ikinci taramadan sayınca 72 saat içinde geliyorlar', value: 'last_scan' },
          { id: 'bd3b', text: 'The tile matches \'shipped\' and \'delivered\' case-sensitively, so the carrier\'s capitalised rows drop out', text_tr: 'Kutu \'shipped\' ve \'delivered\'ı büyük-küçük harfe duyarlı eşliyor, kargonun büyük harfli satırları düşüyor', value: 'case' },
          { id: 'bd3c', text: 'The tile divides by all 10 orders in the log, pending and cancelled included', text_tr: 'Kutu kayıttaki 10 siparişin hepsine bölüyor, bekleyen ve iptal edilenler dahil', value: 'all_orders' },
          { id: 'bd3d', text: 'The log mixes time zones, so some deliveries look faster than they were', text_tr: 'Kayıt saat dilimlerini karıştırıyor, bazı teslimatlar olduğundan hızlı görünüyor', value: 'time_zone' }
        ],
        correctOptionId: 'bd3a',
        explanation: 'The latest scan. From the first scan, 33 takes 72.5 hours and 35 takes 77.2; from the repeated scan they take 66.8 and 68.6, under the SLA, and 4 late becomes 2. Check each alternative against the number on the tile: a case-sensitive match reads 3 of 4 (75.0%), and the whole log as the denominator reads 4 of 10 (40.0%), so neither gives 2 of 7. The log carries no time zone at all. Reconciling starts from the number: find the definition that reproduces it, then the rows it treats differently.',
        explanation_tr: 'Son tarama. İlk taramadan sayınca 33 72,5 saat, 35 77,2 saat sürer; tekrar taramadan sayınca 66,8 ve 68,6, SLA\'nın altında, ve 4 geç 2\'ye düşer. Her alternatifi kutudaki sayıyla kontrol et: büyük-küçük harfe duyarlı eşleşme 4\'te 3 (%75,0) okur, tüm kaydı payda almak 10\'da 4 (%40,0) okur; ikisi de 7\'de 2 vermez. Kayıtta saat dilimi hiç yok. Mutabakat sayıdan başlar: onu üreten tanımı bul, sonra farklı ele aldığı satırları.',
        hints: [
          'Each explanation predicts a number. Which one predicts 2 of 7?',
          'Look at the orders with more than one shipped row'
        ],
        hints_tr: [
          'Her açıklama bir sayı öngörür. Hangisi 7\'de 2 öngörüyor?',
          'Birden fazla shipped satırı olan siparişlere bak'
        ],
        verify: { sql: "WITH s AS (SELECT order_id, MAX(event_at) AS shipped_at FROM order_events WHERE lower(event) = 'shipped' GROUP BY order_id), d AS (SELECT order_id, MIN(event_at) AS delivered_at FROM order_events WHERE lower(event) = 'delivered' GROUP BY order_id), t AS (SELECT (julianday(d.delivered_at) - julianday(s.shipped_at)) * 24 AS h FROM d JOIN s ON s.order_id = d.order_id) SELECT SUM(h > 72) AS late, COUNT(*) AS delivered, printf('%.1f', ROUND(100.0 * SUM(h > 72) / COUNT(*), 1)) AS pct FROM t" },
        concepts: ['Reconciliation', 'Metric Definition', 'Event Logs']
      },
      {
        id: 'bie-d4',
        order: 8,
        type: 'mcq',
        title: 'The cut that says where to act',
        title_tr: 'Nerede harekete geçileceğini söyleyen kırılım',
        description: 'The manager\'s next question: **"Is it the warehouse or the carrier?"** The log has a payment, a shipped and a delivered event per order. Which view answers it?',
        description_tr: 'Yöneticinin sonraki sorusu: **"Sorun depoda mı, kargoda mı?"** Kayıtta sipariş başına bir payment, bir shipped ve bir delivered olayı var. Hangi görünüm bunu cevaplar?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'ecommerce',
        options: [
          { id: 'bd4a', text: 'Per order, hours from payment to first shipped scan beside hours from first shipped scan to delivery, each as its own distribution', text_tr: 'Sipariş başına, ödemeden ilk shipped taramasına saat ile ilk shipped taramasından teslimata saat, her biri kendi dağılımı olarak yan yana', value: 'legs' },
          { id: 'bd4b', text: 'The late rate by country', text_tr: 'Ülkeye göre geç oranı', value: 'country' },
          { id: 'bd4c', text: 'The late rate by product category', text_tr: 'Ürün kategorisine göre geç oranı', value: 'category' },
          { id: 'bd4d', text: 'Orders placed per day', text_tr: 'Günlük verilen sipariş sayısı', value: 'volume' }
        ],
        correctOptionId: 'bd4a',
        explanation: 'Split the time into its two legs. The warehouse owns payment to shipped, the carrier owns shipped to delivered, and the question is which leg is long, so the view shows both, per order, as distributions (a median and a tail say more than one average). Country and category can point at a carrier route or a bulky product, but they mix both legs in one number. Order volume is context, not an answer. Note that the SLA in this case only times the carrier\'s leg: say so when you show it.',
        explanation_tr: 'Süreyi iki bacağına ayır. Ödemeden shipped\'e depo, shipped\'ten delivered\'a kargo sorumlu; soru hangi bacağın uzun olduğu, yani görünüm ikisini de sipariş başına dağılım olarak gösterir (medyan ve kuyruk tek bir ortalamadan fazlasını söyler). Ülke ve kategori bir kargo hattını ya da hacimli bir ürünü işaret edebilir ama iki bacağı tek sayıda karıştırır. Sipariş hacmi bağlamdır, cevap değil. Bu vakadaki SLA\'nın yalnızca kargonun bacağını ölçtüğünü not et: gösterirken bunu söyle.',
        hints: [
          'Who owns each part of the time between payment and delivery?',
          'A cut that mixes both owners cannot separate them'
        ],
        hints_tr: [
          'Ödeme ile teslimat arasındaki sürenin her parçası kimin sorumluluğunda?',
          'İki sorumluyu karıştıran bir kırılım onları ayıramaz'
        ],
        verify: { statesNoNumber: true },
        concepts: ['Dashboard Design', 'Root Cause', 'Process Legs']
      },
      {
        id: 'bie-p4',
        order: 9,
        type: 'mcq',
        title: 'Which line prints the tile\'s number?',
        title_tr: 'Kutudaki sayıyı hangi satır yazdırır?',
        description: 'The hours to deliver from question 3, checked in Python. Which line prints the tile\'s **57.1**?',
        description_tr: '3. sorudaki teslim saatleri, Python\'da kontrol ediliyor. Kutudaki **57.1**\'i hangi satır yazdırır?',
        timeLimit: 3 * 60,
        difficulty: 'Medium',
        points: 10,
        dataset: 'ecommerce',
        codeSnippets: [
          { label: 'The code', label_tr: 'Kod', lang: 'python', code: "hours = [42.4, 70.7, 64.6, 72.5, 77.2, 74.4, 78.2]\nlate = [h for h in hours if h > 72]\n\nprint(len(late) // len(hours) * 100)           # A\nprint(round(len(late) / len(hours), 1) * 100)  # B\nprint(round(100 * len(late) / len(hours), 1))  # C\nprint(int(100 * len(late) / len(hours)))       # D" }
        ],
        options: [
          { id: 'bp4a', text: 'Line A', text_tr: 'A satırı', value: 'A' },
          { id: 'bp4b', text: 'Line B', text_tr: 'B satırı', value: 'B' },
          { id: 'bp4c', text: 'Line C', text_tr: 'C satırı', value: 'C' },
          { id: 'bp4d', text: 'Line D', text_tr: 'D satırı', value: 'D' }
        ],
        correctOptionId: 'bp4c',
        explanation: 'C prints 57.1: multiply by 100 first, divide, then round once at the end. A prints 0, because // is floor division and 4 // 7 is 0 before the 100 is applied. B prints 60.0: rounding the share to 0.6 before the 100 is applied throws away the precision, so a 57.1% tile reads 60. D prints 57: int() truncates. The same order applies in SQL: 100.0 * late / delivered, rounded last.',
        explanation_tr: 'C 57.1 yazdırır: önce 100 ile çarp, böl, sonda bir kez yuvarla. A 0 yazdırır, çünkü // tam bölmedir ve 100 uygulanmadan önce 4 // 7 sıfırdır. B 60.0 yazdırır: 100 uygulanmadan önce payı 0.6\'ya yuvarlamak hassasiyeti atar, %57,1\'lik kutu 60 okur. D 57 yazdırır: int() keser. Aynı sıra SQL\'de de geçerli: 100.0 * late / delivered, en son yuvarlanır.',
        hints: [
          'What does // do with 4 and 7?',
          'Round once, at the end'
        ],
        hints_tr: [
          '// 4 ve 7 ile ne yapar?',
          'Bir kez, en sonda yuvarla'
        ],
        verify: { python: 'stdout' },
        concepts: ['Python Arithmetic', 'Rounding', 'Rates']
      },
      {
        id: 'bie-q2',
        order: 10,
        title: 'Write the tile: late-delivery rate',
        title_tr: 'Kutuyu yaz: geç teslimat oranı',
        description: 'Write the tile from question 2 as one query on **order_events**. Return **one row**: **delivered_orders** (orders with a delivered scan and a shipped scan), **late_orders** (delivered more than **72 hours** after the order\'s **first** shipped scan) and **late_rate_pct** (late_orders as a percentage of delivered_orders, rounded to 1 decimal). Match event names in **any case**.',
        description_tr: '2. sorudaki kutuyu **order_events** üzerinde tek sorgu olarak yaz. **Tek satır** döndür: **delivered_orders** (delivered ve shipped taraması olan siparişler), **late_orders** (siparişin **ilk** shipped taramasından **72 saatten** fazla sonra teslim edilenler) ve **late_rate_pct** (late_orders\'ın delivered_orders\'a yüzdesi, 1 ondalık). Olay adlarını **büyük-küçük harf fark etmeden** eşle.',
        timeLimit: 9 * 60,
        difficulty: 'Medium',
        points: 20,
        dataset: 'ecommerce',
        solution: "WITH shipped AS (SELECT order_id, MIN(event_at) AS shipped_at FROM order_events WHERE lower(event) = 'shipped' GROUP BY order_id), delivered AS (SELECT order_id, MIN(event_at) AS delivered_at FROM order_events WHERE lower(event) = 'delivered' GROUP BY order_id), timed AS (SELECT (julianday(d.delivered_at) - julianday(s.shipped_at)) * 24 AS hours FROM delivered d JOIN shipped s ON s.order_id = d.order_id) SELECT COUNT(*) AS delivered_orders, SUM(CASE WHEN hours > 72 THEN 1 ELSE 0 END) AS late_orders, ROUND(100.0 * SUM(CASE WHEN hours > 72 THEN 1 ELSE 0 END) / COUNT(*), 1) AS late_rate_pct FROM timed",
        gradingNotes: 'Reference: 7 delivered orders, 4 late, 57.1%. Graded on the row. Full marks need: the first shipped scan (MIN), because the latest scan reads 2 late, 28.6%; lower(event), because an exact match reads 4 delivered, 3 late, 75.0%; the delivered orders as the denominator, not all 10 in the log; 100.0 before the division, because integer division reads 57.0. In the follow-up, say what the tile does with the in-transit order.',
        gradingNotes_tr: 'Referans: 7 teslim edilen sipariş, 4 geç, %57,1. Satır üzerinden puanlanır. Tam puan için: ilk shipped taraması (MIN), çünkü son tarama 2 geç, %28,6 okur; lower(event), çünkü birebir eşleşme 4 teslim, 3 geç, %75,0 okur; payda olarak kayıttaki 10 sipariş değil teslim edilenler; bölmeden önce 100.0, çünkü tam sayı bölmesi 57.0 okur. Takip sorusunda kutunun yoldaki siparişle ne yaptığını söyle.',
        hints: [
          'Build question 3\'s hours first, then count over them',
          'SUM(CASE WHEN … THEN 1 ELSE 0 END) counts the late ones; multiply by 100.0 before dividing'
        ],
        hints_tr: [
          'Önce 3. sorunun saatlerini kur, sonra onların üzerinden say',
          'SUM(CASE WHEN … THEN 1 ELSE 0 END) geçleri sayar; bölmeden önce 100.0 ile çarp'
        ],
        concepts: ['CTE', 'Conditional Aggregation', 'Rates', 'Date Functions']
      }
    ],
    passingScore: 60
  }

];

// Categories for filtering
window.interviewCategories = [
  { id: 'all', label: 'All Interviews', icon: '📋' },
  { id: 'free', label: 'Free', icon: '🆓' },
  { id: 'top10', label: 'Classic Patterns', icon: '🔥' },
  { id: 'data-analyst', label: 'Data Analyst', icon: '📊' },
  { id: 'backend', label: 'Backend Engineer', icon: '⚙️' },
  { id: 'faang', label: 'Hard', icon: '🏢' },
  { id: 'senior', label: 'Senior Level', icon: '👨‍💼' }
];

// Get category for an interview
window.getInterviewCategory = (interview) => {
  if (interview.isFree) return 'free';
  if (interview.id === 'top-10-most-asked') return 'top10';
  if (interview.id.includes('analyst') || interview.id.includes('business')) return 'data-analyst';
  if (interview.id.includes('backend')) return 'backend';
  if (interview.id.includes('faang')) return 'faang';
  if (interview.id.includes('senior')) return 'senior';
  return 'all';
};
