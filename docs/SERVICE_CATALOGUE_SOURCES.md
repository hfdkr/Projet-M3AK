# Service catalogue and its sources

Written by `npm run catalogue:report -w backend` from `backend/prisma/catalogue/` and `backend/prisma/articles.js`. Do not edit by hand: change the catalogue and run the command again.

**73 services in 16 topics:** 21 checked, 41 general, 11 awaiting verification. **14 articles.**

## What the labels mean

| Label | Meaning | What the page may say |
|---|---|---|
| Checked | The facts were read on the official page, on the date shown | Fees, conditions and contacts, each with its source |
| General | The text explains the procedure in general terms | No fee, no condition, no contact |
| Awaiting | The official page could not be opened during the check | The same, plus a warning to ask the administration |

A test refuses a fee, a condition or a contact on a service that is not checked, and the API refuses the label "Checked" without a source and a date. All labels describe a reading by this student project, not an approval by an administration. The three languages were written for M3ak; they are not official translations.

## How to check a service again

1. Open its official page. Use only pages of the administration in charge.
2. Compare the audience, the documents, the fee and the contact.
3. In Administration, Services, correct the text in the three languages, set the label, the date and the source.
4. If the page is down or refuses access, use "Awaiting verification". Do not copy a blog or a news site.

Seeding again never overwrites what an administrator changed.

## Open data

| Data | Source | Licence | Taken on | How it gets here |
|---|---|---|---|---|
| Internet users, urban population, mobile subscriptions, population, life expectancy | [World Bank, World Development Indicators](https://data.worldbank.org/country/morocco) | CC BY 4.0 | 2026-12-26 | `npm run data:update -w frontend` calls the public API and rewrites `frontend/src/data/morocco.json`. Run by hand, reviewed, then committed |
| Pharmacies, hospitals, police, town halls and other places | [OpenStreetMap](https://www.openstreetmap.org/copyright) through the Overpass API | ODbL | Asked live | The browser asks directly; M3ak stores nothing. If the service is down, the page offers a link to Google Maps |

Not used: pages that refuse automated reading, sources without a clear licence, and the literacy figure of the World Bank (2014, too old to show as current).

## Health

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Medical appointment | `medical-appointment` | Checked | 2026-12-26 | [Mawiidi, ministère de la Santé](https://www.mawiidi.ma/) |
| Home care visit | `home-visit` | General |  | [Ministère de la Santé](https://www.sante.gov.ma/) |
| Health cover (AMO Tadamon) | `health-cover` | Checked | 2026-12-26 | [Maroc.ma, politique sociale](https://maroc.ma/ar/الدعم-الاجتماعي) |
| Remote consultation | `tele-consultation` | General |  | [Ministère de la Santé](https://www.sante.gov.ma/) |
| Health reimbursements and allowances | `care-reimbursement` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم) |

## Education

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| School enrolment or transfer | `school-enrolment` | General |  | [Ministère de l'Éducation nationale](https://www.men.gov.ma/) |
| Student grant (Minhaty) | `student-scholarship` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم), [Minhaty](https://www.minhaty.ma/) |
| Diploma equivalence | `diploma-equivalence` | General |  | [Ministère de l'Enseignement supérieur](https://www.enssup.gov.ma/) |
| Vocational training (OFPPT) | `vocational-training` | Awaiting |  | [www.myway.ac.ma](https://www.myway.ac.ma/) |
| University pre-registration | `university-pre-registration` | General |  | [Cursus Sup](https://www.cursussup.gov.ma/) |
| Massar student portal | `massar-student-portal` | Awaiting |  | [massarservice.men.gov.ma](https://massarservice.men.gov.ma/) |
| Baccalaureate certificate | `baccalaureate-certificate` | General |  | [Ministère de l'Éducation nationale](https://www.men.gov.ma/) |
| Baccalaureate as a free candidate | `free-candidate-baccalaureate` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم) |

## Employment

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Job search support | `job-search-support` | General |  | [ANAPEC](https://anapec.ma/) |
| Public service exams | `public-exam-application` | Checked | 2026-12-26 | [Emploi-public.ma](https://www.emploi-public.ma/fr/), [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم) |
| Social security (CNSS) | `social-security` | Awaiting |  | [www.cnss.ma](https://www.cnss.ma/) |
| Training and integration contract | `training-integration-contract` | Checked | 2026-12-26 | [ANAPEC](https://anapec.ma/) |
| Work abroad | `work-abroad` | General |  | [ANAPEC](https://anapec.ma/) |

## Housing and property

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Direct housing aid (Daam Sakane) | `housing-aid` | Checked | 2026-12-26 | [Maroc.ma, politique sociale](https://maroc.ma/ar/الدعم-الاجتماعي), [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم) |
| Ownership certificate | `ownership-certificate` | Checked | 2026-12-26 | [ANCFCC](https://www.ancfcc.gov.ma/) |
| Building or renovation permit | `building-permit` | General |  | [Rokhas](https://www.rokhas.ma/) |
| Lease agreement | `lease-registration` | Awaiting |  | [www.idarati.ma](https://www.idarati.ma/) |
| Land title alerts (Mohafadati) | `mohafadati` | General |  | [ANCFCC](https://www.ancfcc.gov.ma/) |
| Cadastral plan | `cadastral-plan` | Checked | 2026-12-26 | [ANCFCC](https://www.ancfcc.gov.ma/) |

## Civil registry

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Birth certificate | `birth-certificate` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم), [Watiqa](https://www.watiqa.ma/) |
| Marriage certificate | `marriage-certificate` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم), [Collectivités territoriales](https://www.collectivites-territoriales.gov.ma/) |
| Death certificate | `death-certificate` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم), [Collectivités territoriales](https://www.collectivites-territoriales.gov.ma/) |
| Residence certificate | `residence-certificate` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم), [Collectivités territoriales](https://www.collectivites-territoriales.gov.ma/) |
| Family booklet | `family-booklet` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم), [Collectivités territoriales](https://www.collectivites-territoriales.gov.ma/) |
| Name or record correction | `civil-status-correction` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم), [Collectivités territoriales](https://www.collectivites-territoriales.gov.ma/) |
| Civil status archive | `civil-status-archive` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم), [Collectivités territoriales](https://www.collectivites-territoriales.gov.ma/) |

## Identity and travel

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| National identity card (CNIE) | `national-id-card` | General |  | [DGSN, portail CNIE](https://www.cnie.ma/) |
| Biometric passport | `passport` | Checked | 2026-12-26 | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم), [Passeport.ma](https://www.passeport.ma/ar) |
| Residence permit | `residence-permit` | Awaiting |  | [www.idarati.ma](https://www.idarati.ma/) |
| Consular services | `consular-services` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم) |

## Social support

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Direct social aid | `social-aid` | Checked | 2026-12-26 | [Maroc.ma, politique sociale](https://maroc.ma/ar/الدعم-الاجتماعي) |
| Social registry (RNP and RSU) | `social-registry` | Checked | 2026-12-26 | [Maroc.ma, politique sociale](https://maroc.ma/ar/الدعم-الاجتماعي) |

## Driving and vehicles

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Driving licence | `driving-licence` | Checked | 2026-12-26 | [NARSA Services, permis de conduire](https://khadamatnarsa.ma/fr/services/permis-de-conduire), [NARSA, E-Rokhsati (24/11/2026)](https://www.narsa.ma/fr/e-rokhsati-dematerialisation-des-procedures-du-renouvellement-et-du-duplicata-des-permis-de) |
| Vehicle registration | `vehicle-registration` | Checked | 2026-12-26 | [NARSA Services, carte grise](https://khadamatnarsa.ma/fr/services/carte-grise) |
| First driving licence | `first-driving-licence` | Checked | 2026-12-26 | [NARSA Services, permis de conduire](https://khadamatnarsa.ma/fr/services/permis-de-conduire) |
| Train tickets and timetables | `train-travel` | General |  | [ONCF](https://www.oncf.ma/fr) |

## Taxes

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Income tax and VAT | `income-tax` | General |  | [Direction générale des impôts](https://www.tax.gov.ma/) |
| Annual vehicle tax | `vehicle-tax` | General |  | [Direction générale des impôts](https://www.tax.gov.ma/) |
| Housing and local taxes | `local-taxes` | Awaiting |  | [www.tgr.gov.ma](https://www.tgr.gov.ma/) |

## Bills and fees

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Water, electricity and phone bills | `utility-bills` | General |  | [ONEE](https://www.onee.ma/fr) |
| Government fees | `government-fees` | Awaiting |  | [www.tgr.gov.ma](https://www.tgr.gov.ma/) |
| Traffic fines | `traffic-fines` | General |  | [NARSA](https://www.narsa.ma/fr) |
| Insurance | `insurance` | General |  | [ACAPS](https://www.acaps.ma/fr) |
| Transport and service subscriptions | `subscriptions` | General |  | [ONCF](https://www.oncf.ma/fr) |

## Business creation

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Create a company online | `company-creation` | Checked | 2026-12-26 | [DirectEntreprise](https://www.directentreprise.ma/) |
| Self-employed status | `auto-entrepreneur` | General |  | [ANAPEC](https://anapec.ma/) |
| Trademark and company register | `commercial-name-trademark` | General |  | [OMPIC](https://www.ompic.ma/) |
| Loan guarantees for businesses | `business-financing` | General |  | [Tamwilcom](https://www.tamwilcom.ma/) |
| Regional investment centres | `investment-centre` | General |  | [CRI-Invest](https://www.cri-invest.ma/) |

## Law and rights

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Criminal record extract | `criminal-record` | Checked | 2026-12-26 | [Ministère de la Justice, casier judiciaire](https://casierjudiciaire.justice.gov.ma/) |
| Follow a court case | `court-cases` | General |  | [Mahakim](https://www.mahakim.ma/) |
| Laws and regulations | `legal-texts` | General |  | [Adala](https://adala.justice.gov.ma/) |
| Your personal data | `personal-data-rights` | Awaiting |  | [www.cndp.ma](https://www.cndp.ma/) |

## Family and community

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Support for widows | `widow-support` | Checked | 2026-12-26 | [Maroc.ma, politique sociale](https://maroc.ma/ar/الدعم-الاجتماعي) |
| Support for people with disabilities | `disability-support` | Checked | 2026-12-26 | [Maroc.ma, politique sociale](https://maroc.ma/ar/الدعم-الاجتماعي) |
| Learn Arabic online (E-Madrassa) | `learn-arabic-online` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم) |

## Public administration

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Registration with the local authority | `local-authority-registration` | General |  | [Collectivités territoriales](https://www.collectivites-territoriales.gov.ma/) |
| Public gathering permit | `public-gathering-permit` | Awaiting |  | [www.idarati.ma](https://www.idarati.ma/) |
| Civil protection | `civil-protection-inspection` | Awaiting |  | [www.idarati.ma](https://www.idarati.ma/) |
| Complaint about a public service | `public-complaint` | Checked | 2026-12-26 | [Portail national des réclamations](https://www.chikaya.ma/) |
| Access to public information | `access-to-information` | Awaiting |  | [www.chafafiya.ma](https://www.chafafiya.ma/) |
| All official procedures (Idarati) | `official-procedures` | General |  | [Idarati](https://www.idarati.ma/), [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم) |
| Civil pension estimate | `civil-pension-estimate` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم) |

## Youth and scholarships

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Youth Pass (Pass Jeunes) | `youth-pass` | Checked | 2026-12-26 | [Pass Jeunes](https://passjeunes.ma/fr) |
| Scholarships to study abroad | `study-abroad-scholarship` | General |  | [Maroc.ma, services numériques](https://maroc.ma/ar/الخدمات-الرقمية/العموم) |

## Skills and careers

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| Training for a job (Taehil) | `taehil-training` | Checked | 2026-12-26 | [ANAPEC](https://anapec.ma/) |
| Programme for graduates and managers (Kafaat) | `kafaat-programme` | Checked | 2026-12-26 | [ANAPEC](https://anapec.ma/) |
| Apprenticeship | `apprenticeship-training` | General |  | [ANAPEC](https://anapec.ma/) |

## Articles

| Name | Address | Label | Checked on | Official pages |
|---|---|---|---|---|
| A baby is born | `a-new-baby` | General |  | none |
| After the baccalaureate | `after-the-baccalaureate` | General |  | none |
| Buying a home | `buying-a-home` | Checked | 2026-12-26 | [Maroc.ma, politique sociale](https://maroc.ma/ar/الدعم-الاجتماعي), [ANCFCC](https://www.ancfcc.gov.ma/) |
| Looking for work | `looking-for-work` | Checked | 2026-12-26 | [ANAPEC](https://anapec.ma/), [Emploi-public.ma](https://www.emploi-public.ma/fr/), [Ministère de la Justice, casier judiciaire](https://casierjudiciaire.justice.gov.ma/) |
| Starting a business | `starting-a-business` | Checked | 2026-12-26 | [DirectEntreprise](https://www.directentreprise.ma/) |
| Asking for social support | `asking-for-social-support` | Checked | 2026-12-26 | [Maroc.ma, politique sociale](https://maroc.ma/ar/الدعم-الاجتماعي) |
| Lost or stolen papers | `lost-papers` | Checked | 2026-12-26 | [NARSA, 24/11/2026](https://www.narsa.ma/fr/e-rokhsati-dematerialisation-des-procedures-du-renouvellement-et-du-duplicata-des-permis-de), [NARSA Services, carte grise](https://khadamatnarsa.ma/fr/services/carte-grise) |
| Between 16 and 30? Museums are free | `youth-pass-offers` | Checked | 2026-12-26 | [Pass Jeunes](https://passjeunes.ma/fr) |
| Public service competitions, every day | `public-service-competitions` | Checked | 2026-12-26 | [Emploi-public.ma](https://www.emploi-public.ma/fr/) |
| A first experience, paid | `first-experience-contract` | Checked | 2026-12-26 | [ANAPEC](https://anapec.ma/) |
| Studying abroad with a scholarship | `scholarships-abroad` | General |  | none |
| The driving licence goes online | `driving-licence-online` | Checked | 2026-12-26 | [NARSA, 24/11/2026](https://www.narsa.ma/fr/e-rokhsati-dematerialisation-des-procedures-du-renouvellement-et-du-duplicata-des-permis-de) |
| Your criminal record extract, by email | `criminal-record-by-email` | Checked | 2026-12-26 | [Ministère de la Justice, casier judiciaire](https://casierjudiciaire.justice.gov.ma/) |
| A problem with a service? Call 3737 | `complain-and-get-an-answer` | Checked | 2026-12-26 | [Portail national des réclamations](https://www.chikaya.ma/) |
