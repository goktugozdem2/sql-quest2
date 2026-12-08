# Amazon — open Business Intelligence Engineer postings, counts only (2026-12-08)

**Read:** 2026-12-08 (R1). **How:** Amazon's own job site, the public search
JSON that `amazon.jobs` itself calls
(`https://www.amazon.jobs/en/search.json`; robots.txt disallows only
`/internal` paths). Two queries, results merged and de-duplicated by the
posting's id: the `business-intelligence` job category (176 hits, all read)
and the phrase "business intelligence engineer" (125 hits, all read) — 208
distinct postings. Each result carries the posting's `description`,
`basic_qualifications` and `preferred_qualifications`; those three fields
were searched. Four requests, 1.5 s apart. No posting text is kept here
(copyright); only counts, titles and URLs.

**Filter:** the title names a Business Intelligence Engineer (incl. "Business
Intel Engineer", "BI Engineer", "BIE", and the "Business Intelligent
Engineer" spelling); interns excluded. **M = 96** (41 USA, 35 India, 7
Japan, 3 Canada, 3 Mexico, 2 UK, 2 UAE, 1 each Slovakia, Brazil, Turkey).
Business analysts, data engineers and BI managers were left out.

**Caveat on M.** The search JSON answers what Amazon's search box answers on
the day. It is not proven to list every open BIE posting worldwide; read the
counts as "of the 96 BIE postings Amazon's job search returned on 8 Dec
2026".

A page may say "N of the 96 Amazon Business Intelligence Engineer postings
on amazon.jobs on 8 Dec 2026 name X". That is a dated count of documents R1
read, never a claim about how often anything is asked in an interview.

## Counts (postings that name the term at least once)

| term | postings |
|---|---|
| SQL | **91 of 96** (24 say "advanced SQL") |
| Python | 85 of 96 |
| R (as a language, case-sensitive "R") | 51 of 96 |
| **Redshift** | **75 of 96** — but in Amazon's shared qualification lines, not as "our warehouse": 62 carry a line about analysing and interpreting data "with Redshift, Oracle, NoSQL etc", 50 a line naming "AWS solutions such as EC2, DynamoDB, S3, and Redshift" (a posting can carry both) |
| Oracle | 71 of 96 (almost all in the Redshift / Oracle / NoSQL line) |
| MySQL | 3 of 96 |
| PostgreSQL | 1 of 96 |
| Spark SQL | 2 of 96 |
| Athena | 2 of 96 |
| Snowflake, BigQuery, Teradata, SQL Server / T-SQL | 0 of 96 |
| any BI tool (QuickSight, Tableau, Power BI, Looker, MicroStrategy) | 78 of 96 (QuickSight 75, Tableau 72, Power BI 11 — mostly listed together as examples) |
| dashboard | 65 of 96 |
| ETL | 77 of 96 |
| data modelling | 77 of 96 |
| A/B testing or experiments | 34 of 96 |
| Excel | 31 of 96 |
| window functions | 1 of 96 |
| CTEs | 0 of 96 |
| an assessment platform (HackerRank, CodeSignal) or "online assessment" | 0 of 96 |

**What it settles for the page.** The Amazon page's dialect FAQ says "We
have no source for what Amazon runs internally". Amazon's own BIE postings
name Redshift (75 of 96), next to Oracle and NoSQL, and its AWS stack — a
first-party, dated line the page can carry, the way Wise's did on 12-06.
What it does **not** settle: no posting says the online assessment or any
interview round is written in Redshift's dialect, and one candidate report
(June 2025, `amazon.md` A13) says the OA "leaned into MySQL-style syntax".
Do not imply the interview runs on Redshift.

**For C5 / G1, unchanged:** the postings say nothing about the interview's
format; Amazon's BIE prep page (A1, re-read 2026-12-08, unchanged) is the
first-party format source.

## The 96 postings (newest posted first)

| title | country | posted | URL |
|---|---|---|---|
| Business Intelligence Engineer, JP OPS STAR | JPN | 2026-12-08 | https://www.amazon.jobs/en/jobs/10622939/business-intelligence-engineer-jp-ops-star |
| Business Intelligence Engineer, AWF Exports Visibility Team | USA | 2026-12-04 | https://www.amazon.jobs/en/jobs/10620779/business-intelligence-engineer-awf-exports-visibility-team |
| Business Intelligence Engineer, eCS Data Engineering and Analytics | IND | 2026-12-04 | https://www.amazon.jobs/en/jobs/10620789/business-intelligence-engineer-ecs-data-engineering-and-analytics |
| Business Intelligence Engineer | IND | 2026-12-04 | https://www.amazon.jobs/en/jobs/10621548/business-intelligence-engineer |
| Business Intel Engineer II,  IN Prime | IND | 2026-12-04 | https://www.amazon.jobs/en/jobs/10620691/business-intel-engineer-ii-in-prime |
| Senior Business Intelligence Engineer, WW Promotions and Events Data and Insights, WW Promotions and Events Data and Insights | CAN | 2026-12-03 | https://www.amazon.jobs/en/jobs/10620602/senior-business-intelligence-engineer-ww-promotions-and-events-data-and-insights-ww-promotions-and-events-data-and-insights |
| Business Intelligence Engineer, ProServe Strategy & Operations - ProServe Analytics and Intelligence Center | CAN | 2026-12-03 | https://www.amazon.jobs/en/jobs/10619984/business-intelligence-engineer-proserve-strategy-operations-proserve-analytics-and-intelligence-center |
| Business Intelligence Engineer, Global Procurement Organization | USA | 2026-12-02 | https://www.amazon.jobs/en/jobs/10619151/business-intelligence-engineer-global-procurement-organization |
| BI Engineer, UAE National | ARE | 2026-11-30 | https://www.amazon.jobs/en/jobs/10616111/bi-engineer-uae-national |
| Business Intelligence Engineer, Prime Video Finance | IND | 2026-11-27 | https://www.amazon.jobs/en/jobs/10615772/business-intelligence-engineer-prime-video-finance |
| Senior Business Intelligence Engineer, FBA Growth Segments Intelligence | IND | 2026-11-27 | https://www.amazon.jobs/en/jobs/10615576/senior-business-intelligence-engineer-fba-growth-segments-intelligence |
| Business Intelligence Engineer, II, Amazon FinAuto - GREF Tech, Data and Analytics | IND | 2026-11-27 | https://www.amazon.jobs/en/jobs/10613999/business-intelligence-engineer-ii-amazon-finauto-gref-tech-data-and-analytics |
| Business Intelligence Engineer, Global Data Analytics (GDA), Finance Operations | SVK | 2026-11-26 | https://www.amazon.jobs/en/jobs/10615405/business-intelligence-engineer-global-data-analytics-gda-finance-operations |
| Business Intelligence Engineer | GBR | 2026-11-25 | https://www.amazon.jobs/en/jobs/10612517/business-intelligence-engineer |
| Business Intelligence Engineer, RSI | GBR | 2026-11-24 | https://www.amazon.jobs/en/jobs/10612520/business-intelligence-engineer-rsi |
| Business Intelligence Engineer, Amazon Fuse | USA | 2026-11-24 | https://www.amazon.jobs/en/jobs/10611886/business-intelligence-engineer-amazon-fuse |
| BIE II, Customer Delivery Excellence, Transportation Execution | USA | 2026-11-24 | https://www.amazon.jobs/en/jobs/10612908/bie-ii-customer-delivery-excellence-transportation-execution |
| Sr. Business Intel Engineer, Customer Shopping and Delivery Experience | IND | 2026-11-20 | https://www.amazon.jobs/en/jobs/10610078/sr-business-intel-engineer-customer-shopping-and-delivery-experience |
| Business Intelligence Engineer, Japan Central Ops | JPN | 2026-11-20 | https://www.amazon.jobs/en/jobs/10609981/business-intelligence-engineer-japan-central-ops |
| Business Intelligence Engineer III, AMZL ORBIT | USA | 2026-11-19 | https://www.amazon.jobs/en/jobs/10609394/business-intelligence-engineer-iii-amzl-orbit |
| Business Intelligence Engineer, BR Stores - MVR | BRA | 2026-11-19 | https://www.amazon.jobs/en/jobs/10609570/business-intelligence-engineer-br-stores-mvr |
| Business Intelligence Engineer II - AMZ10563803 | USA | 2026-11-18 | https://www.amazon.jobs/en/jobs/10608031/business-intelligence-engineer-ii-amz10563803 |
| Sr. Business Intelligence Engineer, AOP (Analytics Operations and Programs), AOP | IND | 2026-11-17 | https://www.amazon.jobs/en/jobs/10606848/sr-business-intelligence-engineer-aop-analytics-operations-and-programs-aop |
| BIE II, Shopping Experience, MEA5 Product Org | ARE | 2026-11-16 | https://www.amazon.jobs/en/jobs/10605785/bie-ii-shopping-experience-mea5-product-org |
| Business Intelligence Engineer, WHS Data | IND | 2026-11-15 | https://www.amazon.jobs/en/jobs/10605445/business-intelligence-engineer-whs-data |
| Business Intelligence Engineer II, R2L Analytics | USA | 2026-11-11 | https://www.amazon.jobs/en/jobs/10602870/business-intelligence-engineer-ii-r2l-analytics |
| Business Intelligence Engineer II, Compliance Shared Services (CoSS) | IND | 2026-11-11 | https://www.amazon.jobs/en/jobs/10602691/business-intelligence-engineer-ii-compliance-shared-services-coss |
| Business Intelligence Engineer II, R2L Analytics | USA | 2026-11-11 | https://www.amazon.jobs/en/jobs/10602706/business-intelligence-engineer-ii-r2l-analytics |
| Sr BIE Manager, MEX, Supply Chain | MEX | 2026-11-11 | https://www.amazon.jobs/en/jobs/10602455/sr-bie-manager-mex-supply-chain |
| Business Intelligence Engineer, Prime Video Partner Experience & Supply Chain Analytics | USA | 2026-11-06 | https://www.amazon.jobs/en/jobs/10598615/business-intelligence-engineer-prime-video-partner-experience-supply-chain-analytics |
| Sr. Business Intelligence Engineer, ASP BI | USA | 2026-11-05 | https://www.amazon.jobs/en/jobs/10598055/sr-business-intelligence-engineer-asp-bi |
| Business Intelligence Engineer II, Prime Video APAC and ANZ Analytics Team | IND | 2026-11-03 | https://www.amazon.jobs/en/jobs/10595085/business-intelligence-engineer-ii-prime-video-apac-and-anz-analytics-team |
| BIE II, Tax | IND | 2026-11-03 | https://www.amazon.jobs/en/jobs/10593344/bie-ii-tax |
| BIE II - FBA Product Analytics, FBA Analytics | USA | 2026-11-03 | https://www.amazon.jobs/en/jobs/10596043/bie-ii-fba-product-analytics-fba-analytics |
| Business Intelligence Engineer II | IND | 2026-11-02 | https://www.amazon.jobs/en/jobs/10594152/business-intelligence-engineer-ii |
| Business Intelligence Engineer, FCGT | IND | 2026-11-02 | https://www.amazon.jobs/en/jobs/10594149/business-intelligence-engineer-fcgt |
| Business Intelligence Engineer, Advertising Finance | USA | 2026-10-30 | https://www.amazon.jobs/en/jobs/10593878/business-intelligence-engineer-advertising-finance |
| Business Intelligence Engineer III, Amazon Now | IND | 2026-10-29 | https://www.amazon.jobs/en/jobs/10592019/business-intelligence-engineer-iii-amazon-now |
| Business Intelligence Engineer, Search Capacity | JPN | 2026-10-27 | https://www.amazon.jobs/en/jobs/10590742/business-intelligence-engineer-search-capacity |
| Business Intelligence Engineer II, AWS DC Central Operations | USA | 2026-10-26 | https://www.amazon.jobs/en/jobs/10588747/business-intelligence-engineer-ii-aws-dc-central-operations |
| Business Intelligence Engineer, NA RME Strategy | USA | 2026-10-23 | https://www.amazon.jobs/en/jobs/10587819/business-intelligence-engineer-na-rme-strategy |
| Senior BIE, Business Intelligence & Analytics (BIA) | USA | 2026-10-23 | https://www.amazon.jobs/en/jobs/10588005/senior-bie-business-intelligence-analytics-bia |
| Business Intelligence Engineer, Key | USA | 2026-10-19 | https://www.amazon.jobs/en/jobs/10583029/business-intelligence-engineer-key |
| Business Intelligent Engineer II, Amazon Shipping | IND | 2026-10-19 | https://www.amazon.jobs/en/jobs/10583224/business-intelligent-engineer-ii-amazon-shipping |
| Business Intelligent Engineer II, Amazon Shipping | IND | 2026-10-19 | https://www.amazon.jobs/en/jobs/10583223/business-intelligent-engineer-ii-amazon-shipping |
| Business Intelligence Engineer, Amazon Shipping | IND | 2026-10-19 | https://www.amazon.jobs/en/jobs/10583222/business-intelligence-engineer-amazon-shipping |
| Business Intelligence Engineer III, ORBIT - Capacity Planning BI | USA | 2026-10-16 | https://www.amazon.jobs/en/jobs/10581270/business-intelligence-engineer-iii-orbit-capacity-planning-bi |
| Business Intelligence Engineer Internship Turkey | TUR | 2026-10-15 | https://www.amazon.jobs/en/jobs/10579683/business-intelligence-engineer-internship-turkey |
| Business Intelligence Engineer, SSP Analytics, Seller Success Programs Analytics | USA | 2026-10-15 | https://www.amazon.jobs/en/jobs/10580444/business-intelligence-engineer-ssp-analytics-seller-success-programs-analytics |
| Business Intelligence Engineer, Supply Chain Business Insights | MEX | 2026-10-13 | https://www.amazon.jobs/en/jobs/10577053/business-intelligence-engineer-supply-chain-business-insights |
| EU PPT BI Engineer, EU Production Planning Central Team | IND | 2026-10-13 | https://www.amazon.jobs/en/jobs/10577126/eu-ppt-bi-engineer-eu-production-planning-central-team |
| Business Intelligence Engineer, ShipTech | IND | 2026-10-12 | https://www.amazon.jobs/en/jobs/10576311/business-intelligence-engineer-shiptech |
| Business Intelligence Engineer, Supply Chain Business Insights | MEX | 2026-10-09 | https://www.amazon.jobs/en/jobs/10575277/business-intelligence-engineer-supply-chain-business-insights |
| Business Intelligence Engineer, ROW Supply Chain Analytics | IND | 2026-10-08 | https://www.amazon.jobs/en/jobs/10573002/business-intelligence-engineer-row-supply-chain-analytics |
| Business Intelligence Engineer, eCS Data Engineering and Analytics | IND | 2026-10-05 | https://www.amazon.jobs/en/jobs/10569363/business-intelligence-engineer-ecs-data-engineering-and-analytics |
| Business Intelligence Engineer, Supply Chain Optimization Technologies - International (JP) , SCOT International - JP | JPN | 2026-10-02 | https://www.amazon.jobs/en/jobs/10567686/business-intelligence-engineer-supply-chain-optimization-technologies-international-jp-scot-international-jp |
| Business Intelligence Engineer, Studios Analytics | USA | 2026-09-29 | https://www.amazon.jobs/en/jobs/10564107/business-intelligence-engineer-studios-analytics |
| BIE, Speed Benchmarking, CXBT Capability Team | IND | 2026-09-25 | https://www.amazon.jobs/en/jobs/10560964/bie-speed-benchmarking-cxbt-capability-team |
| Business Intelligence Engineer, Worldwide Defect Elimination Analytics | USA | 2026-09-23 | https://www.amazon.jobs/en/jobs/10558296/business-intelligence-engineer-worldwide-defect-elimination-analytics |
| Business Intel Engineer I, FinOps | IND | 2026-09-23 | https://www.amazon.jobs/en/jobs/10557558/business-intel-engineer-i-finops |
| Business Intelligence Engineer, Forecasting & Labs Analytics | USA | 2026-09-22 | https://www.amazon.jobs/en/jobs/10556953/business-intelligence-engineer-forecasting-labs-analytics |
| Business Intel Engineer I, FinOps | IND | 2026-09-22 | https://www.amazon.jobs/en/jobs/10555779/business-intel-engineer-i-finops |
| Business Intelligence Engineer III, Talent Acquisition Analytics | CAN | 2026-09-22 | https://www.amazon.jobs/en/jobs/10557002/business-intelligence-engineer-iii-talent-acquisition-analytics |
| Business Intelligence Engineer Internship - 2027 (US) | USA | 2026-09-18 | https://www.amazon.jobs/en/jobs/10553765/business-intelligence-engineer-internship-2027-us |
| Business Intelligence Engineer, eCS Data Engineering and Analytics | IND | 2026-09-17 | https://www.amazon.jobs/en/jobs/10551574/business-intelligence-engineer-ecs-data-engineering-and-analytics |
| Business Intelligence Engineer II, SCOT - Long Term Planning and Forecasting | USA | 2026-09-17 | https://www.amazon.jobs/en/jobs/10552186/business-intelligence-engineer-ii-scot-long-term-planning-and-forecasting |
| Principal Business Intelligence Engineer, Amazon Customer Service | USA | 2026-09-15 | https://www.amazon.jobs/en/jobs/10543918/principal-business-intelligence-engineer-amazon-customer-service |
| Sr. Business Intelligence Engineer, AWS Analytics Engineering | USA | 2026-09-14 | https://www.amazon.jobs/en/jobs/10538977/sr-business-intelligence-engineer-aws-analytics-engineering |
| Sr Business Intelligence Engineer III, SCOT - Long Term Planning and Forecasting | USA | 2026-09-14 | https://www.amazon.jobs/en/jobs/10538381/sr-business-intelligence-engineer-iii-scot-long-term-planning-and-forecasting |
| Sr. Business Intel Engineer, Relay Trust | USA | 2026-09-14 | https://www.amazon.jobs/en/jobs/10538973/sr-business-intel-engineer-relay-trust |
| Business Intelligence Engineer, ARTS, ARTS | JPN | 2026-09-07 | https://www.amazon.jobs/en/jobs/10530904/business-intelligence-engineer-arts-arts |
| Business Intelligence Engineer II, Customer Returns , Amazon | IND | 2026-09-06 | https://www.amazon.jobs/en/jobs/10530730/business-intelligence-engineer-ii-customer-returns-amazon |
| Senior Business Intelligence Engineer, ShipTech Analytics | USA | 2026-09-01 | https://www.amazon.jobs/en/jobs/10524231/senior-business-intelligence-engineer-shiptech-analytics |
| Business Intelligence Engineer II, SCOT-FO, PACMAN | USA | 2026-08-28 | https://www.amazon.jobs/en/jobs/10518478/business-intelligence-engineer-ii-scot-fo-pacman |
| Business Intel Engineer III , Global Specialty Recruiting | USA | 2026-08-26 | https://www.amazon.jobs/en/jobs/10515937/business-intel-engineer-iii-global-specialty-recruiting |
| Business Intelligence Engineer, Extended Producer Responsibility | IND | 2026-08-26 | https://www.amazon.jobs/en/jobs/10516157/business-intelligence-engineer-extended-producer-responsibility |
| Sr. Business Intelligence Engineer, Advertising Support and Operations | USA | 2026-08-24 | https://www.amazon.jobs/en/jobs/10512662/sr-business-intelligence-engineer-advertising-support-and-operations |
| Sr. Business Intelligence Engineer, B2C, Amazon Leo | USA | 2026-08-21 | https://www.amazon.jobs/en/jobs/10510008/sr-business-intelligence-engineer-b2c-amazon-leo |
| Sr. Business Intelligence Engineer, Amazon Logistics Japan | JPN | 2026-08-17 | https://www.amazon.jobs/en/jobs/10503252/sr-business-intelligence-engineer-amazon-logistics-japan |
| Sr. Business Intel Engineer, Customer Shopping and Delivery Experience | IND | 2026-08-14 | https://www.amazon.jobs/en/jobs/10502477/sr-business-intel-engineer-customer-shopping-and-delivery-experience |
| Business Intelligence Engineer II, MENA Product | IND | 2026-08-06 | https://www.amazon.jobs/en/jobs/10493904/business-intelligence-engineer-ii-mena-product |
| Business Intelligence Engineer - SCOT, Fulfillment Optimization, SCOT-FO LRN | USA | 2026-08-04 | https://www.amazon.jobs/en/jobs/10491988/business-intelligence-engineer-scot-fulfillment-optimization-scot-fo-lrn |
| Business Intelligence Engineer , North America Supply Chain, Supply Chain Placement | USA | 2026-07-28 | https://www.amazon.jobs/en/jobs/10486626/business-intelligence-engineer-north-america-supply-chain-supply-chain-placement |
| Business Intelligence Engineer III, Intellectual Property Protection | USA | 2026-07-28 | https://www.amazon.jobs/en/jobs/10486522/business-intelligence-engineer-iii-intellectual-property-protection |
| Business Intelligence Engineer, North America Transportation Services | USA | 2026-07-14 | https://www.amazon.jobs/en/jobs/10473759/business-intelligence-engineer-north-america-transportation-services |
| Business Intelligence Engineer, AOP - ROW APEX | IND | 2026-07-02 | https://www.amazon.jobs/en/jobs/10464524/business-intelligence-engineer-aop-row-apex |
| Business Intelligence Engineer II, AOP | IND | 2026-07-02 | https://www.amazon.jobs/en/jobs/10464501/business-intelligence-engineer-ii-aop |
| Business Intelligence Engineer, JWO | IND | 2026-06-29 | https://www.amazon.jobs/en/jobs/10461179/business-intelligence-engineer-jwo |
| Business Intelligence Engineer II, Amazon Freight | USA | 2026-06-17 | https://www.amazon.jobs/en/jobs/10451992/business-intelligence-engineer-ii-amazon-freight |
| Business Intel Engineer II,  IES CFX & Prime | IND | 2026-06-03 | https://www.amazon.jobs/en/jobs/10438456/business-intel-engineer-ii-ies-cfx-prime |
| BIE, External Fulfillment, External Fulfillment | USA | 2026-05-28 | https://www.amazon.jobs/en/jobs/10433566/bie-external-fulfillment-external-fulfillment |
| Sr Business Intelligence Engineer, Amazon Global Data Center Ops Central Insight and Analytics Team | USA | 2026-05-20 | https://www.amazon.jobs/en/jobs/10425338/sr-business-intelligence-engineer-amazon-global-data-center-ops-central-insight-and-analytics-team |
| Business Intelligence Engineer, JP OPS STAR | JPN | 2026-05-20 | https://www.amazon.jobs/en/jobs/10424769/business-intelligence-engineer-jp-ops-star |
| Business Intelligence Engineer - SCOT, Fulfillment Optimization, SCOT-FO | USA | 2026-05-15 | https://www.amazon.jobs/en/jobs/10421802/business-intelligence-engineer-scot-fulfillment-optimization-scot-fo |
| Business Intelligence Engineer, Amazon Last Mile | IND | 2026-05-01 | https://www.amazon.jobs/en/jobs/10408712/business-intelligence-engineer-amazon-last-mile |
| Business Intelligence Engineer, Global Procurement Organization | USA | 2026-04-07 | https://www.amazon.jobs/en/jobs/10385078/business-intelligence-engineer-global-procurement-organization |
