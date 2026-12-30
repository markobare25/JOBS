package com.example.data.util

import com.example.data.model.CountryGuide
import com.example.data.model.CountryInfo
import com.example.data.model.ScholarshipRecord
import com.example.data.model.VisaServiceItem

object TerralinkConstants {
    const val AGENCY_FEE_USD = 10.0
    const val JOBS_PER_PAGE = 20

    // Official recruitment contact channels
    const val APP_NAME = "TimeStamp Employers"
    const val SHARED_APP_URL = "https://ais-pre-7sxdlg4vw5lj2hzmbbtjj7-743212780646.europe-west1.run.app"
    const val CONTACT_PHONE_DISPLAY = "+254 700 000 000"
    const val CONTACT_PHONE_HREF = "+254700000000"
    const val CONTACT_WHATSAPP_NUMBER = "19125091703"
    const val CONTACT_EMAIL = "support@timestampemployers.com"
    const val CONTACT_TELEGRAM_HANDLE = "TimeStampEmployers"
    const val CONTACT_TELEGRAM_URL = "https://t.me/TimeStampEmployers"
    val ADMIN_EMAILS = setOf(
        "travousmaina@gmail.com",
        "lebronderick58@gmail.com",
        "willymorison28@gmail.com"
    )

    val AFRICAN_COUNTRIES = listOf(
        CountryInfo("Kenya", "\uD83C\uDDF0\uD83C\uDDEA", "+254", "KES", "KSh"),
        CountryInfo("Nigeria", "\uD83C\uDDF3\uD83C\uDDEC", "+234", "NGN", "₦"),
        CountryInfo("Ghana", "\uD83C\uDDEC\uD83C\uDDED", "+233", "GHS", "GH₵"),
        CountryInfo("Uganda", "\uD83C\uDDFA\uD83C\uDDEC", "+256", "UGX", "UGX"),
        CountryInfo("Tanzania", "\uD83C\uDDF9\uD83C\uDDFF", "+255", "TZS", "TSh"),
        CountryInfo("South Africa", "\uD83C\uDDFF\uD83C\uDDE6", "+27", "ZAR", "ZAR"),
        CountryInfo("Ethiopia", "\uD83C\uDDEA\uD83C\uDDF9", "+251", "ETB", "ETB"),
        CountryInfo("Rwanda", "\uD83C\uDDF7\uD83C\uDDFC", "+250", "RWF", "RWF"),
        CountryInfo("Cameroon", "\uD83C\uDDE8\uD83C\uDDF2", "+237", "XAF", "FCFA"),
        CountryInfo("Zambia", "\uD83C\uDDFF\uD83C\uDDF2", "+260", "ZMW", "ZMW"),
        CountryInfo("Zimbabwe", "\uD83C\uDDFF\uD83C\uDDFC", "+263", "USD", "$"),
        CountryInfo("Senegal", "\uD83C\uDDF8\uD83C\uDDF3", "+221", "XOF", "CFA"),
        CountryInfo("Côte d'Ivoire", "\uD83C\uDDE8\uD83C\uDDEE", "+225", "XOF", "CFA")
    )

    val INTERNATIONAL_COUNTRIES = listOf(
        "Kenya", "Nigeria", "Ghana", "Uganda", "Tanzania", "South Africa", "Rwanda",
        "Ethiopia", "Botswana", "Zambia", "Zimbabwe", "Egypt", "Morocco",
        "United Kingdom", "Germany", "Netherlands", "Ireland", "France", "Sweden",
        "Norway", "Denmark", "Finland", "Switzerland", "Belgium", "Poland", "Portugal",
        "United States", "Canada",
        "United Arab Emirates", "Saudi Arabia", "Qatar", "Kuwait", "Bahrain", "Oman",
        "Australia", "New Zealand", "Singapore", "Japan", "South Korea", "Malaysia"
    )

    val DESTINATION_INFO = listOf(
        CountryInfo("United Kingdom", "\uD83C\uDDEC\uD83C\uDDE7", "+44", "GBP", "£", "Healthcare, care, IT & hospitality"),
        CountryInfo("Canada", "\uD83C\uDDE8\uD83C\uDDE6", "+1", "CAD", "CAD$", "Hospitality, trades & logistics"),
        CountryInfo("United States", "\uD83C\uDDFA\uD83C\uDDF8", "+1", "USD", "$", "Tech, engineering & nursing"),
        CountryInfo("Germany", "\uD83C\uDDE9\uD83C\uDDEA", "+49", "EUR", "€", "Visa sponsorship, IT & engineering"),
        CountryInfo("Australia", "\uD83C\uDDE6\uD83C\uDDFA", "+61", "AUD", "A$", "Warehouse, nursing & trades"),
        CountryInfo("New Zealand", "\uD83C\uDDF3\uD83C\uDDFF", "+64", "NZD", "NZ$", "Agriculture & healthcare"),
        CountryInfo("Ireland", "\uD83C\uDDEE\uD83C\uDDEA", "+353", "EUR", "€", "Caregiving, IT & hospitality"),
        CountryInfo("Netherlands", "\uD83C\uDDF3\uD83C\uDDF1", "+31", "EUR", "€", "Technology & logistics"),
        CountryInfo("Sweden", "\uD83C\uDDF8\uD83C\uDDEA", "+46", "SEK", "kr", "Engineering, tech & healthcare"),
        CountryInfo("United Arab Emirates", "\uD83C\uDDE6\uD83C\uDDEA", "+971", "AED", "AED", "Hospitality, aviation & tech"),
        CountryInfo("Saudi Arabia", "\uD83C\uDDF8\uD83C\uDDE6", "+966", "SAR", "SAR", "Healthcare, oil & gas & IT"),
        CountryInfo("Singapore", "\uD83C\uDDF8\uD83C\uDDEC", "+65", "SGD", "S$", "Finance, tech & logistics")
    )

    val FEE_EXEMPT_COUNTRIES = setOf(
        "United Kingdom", "Canada", "Australia", "New Zealand",
        "Germany", "Ireland", "Netherlands", "France"
    )

    val JOB_CATEGORIES = listOf(
        "Healthcare and Medical",
        "Nursing and Caregiving",
        "Medical Laboratory",
        "Engineering",
        "Construction",
        "Information Technology",
        "Software Development",
        "Artificial Intelligence",
        "Cybersecurity",
        "Finance and Accounting",
        "Hospitality and Tourism",
        "Hotels and Restaurants",
        "Transport and Logistics",
        "Driving",
        "Warehouse and Factory",
        "Agriculture",
        "Education",
        "Administration",
        "Customer Service",
        "Sales and Marketing",
        "Security",
        "Cleaning and General Labour",
        "Oil and Gas",
        "Manufacturing",
        "Skilled Trades",
        "Domestic and Home Care"
    )

    val POPULAR_CATEGORIES_HOME = listOf(
        "Nursing and Caregiving",
        "Cleaning and General Labour",
        "Warehouse and Factory",
        "Driving",
        "Hotels and Restaurants",
        "Security",
        "Skilled Trades",
        "Information Technology"
    )

    val INDUSTRIES = listOf(
        "Healthcare", "Technology", "Hospitality & Tourism", "Construction & Trades",
        "Transport & Logistics", "Agriculture & Agribusiness", "Manufacturing",
        "Energy & Engineering", "Oil & Gas", "Financial Services",
        "Retail & Customer Service", "Education & Training", "Security & Facilities",
        "Administration & Operations"
    )

    val EXPERIENCE_LEVELS = listOf(
        "No Experience / Entry", "Entry Level (0–1 yr)", "1–3 years",
        "3–5 years", "5+ years", "Senior / Lead"
    )

    val EMPLOYMENT_TYPES = listOf(
        "Full-time", "Part-time", "Casual", "Temporary", "Contract",
        "Permanent", "Seasonal", "Internship", "Apprenticeship",
        "Graduate Trainee", "Skilled", "Unskilled"
    )

    val QUALIFICATION_LEVELS = listOf(
        "Certificate", "Diploma", "Higher Diploma", "Undergraduate Degree",
        "Bachelor's Degree", "Postgraduate Diploma", "Master's Degree",
        "PhD / Doctorate", "Professional Certification", "Short Course",
        "Online Course", "Technical & Vocational Training (TVET)", "Research Opportunity"
    )

    val REPORT_REASONS = listOf(
        "Expired or closed vacancy",
        "Broken or unofficial application link",
        "Suspicious fee request or potential scam",
        "Incorrect salary or sponsorship claim",
        "Duplicate listing",
        "Other issue"
    )

    val VISA_PATHWAYS = listOf(
        "Work Visas" to "Authorization issued by a destination government allowing foreign nationals to legally work for a fixed period.",
        "Skilled Worker Visas" to "Points-based or occupation-list routes for qualified professionals such as nurses, engineers, IT specialists, and tradespeople.",
        "Employer-Sponsored Visas" to "Requires a formal job offer from a licensed employer who sponsors your work authorization or Certificate of Sponsorship.",
        "Work Permits" to "Country-specific residence and employment permits linked to an approved contract, labor test, or quota."
    )

    val COUNTRY_GUIDES = listOf(
        CountryGuide(
            shortName = "UK",
            fullName = "United Kingdom",
            pathway = "Skilled Worker Visa / Health and Care Worker Visa",
            highlights = listOf(
                "Valid job offer and Certificate of Sponsorship (CoS) from a licensed UK sponsor.",
                "Approved English language proof (IELTS/OET or equivalent) where required.",
                "Meets applicable salary threshold and tuberculosis test (for listed countries)."
            ),
            officialUrl = "https://www.gov.uk/skilled-worker-visa"
        ),
        CountryGuide(
            shortName = "USA",
            fullName = "United States",
            pathway = "H-1B / H-2B / EB-3 / O-1 Employment Pathways",
            highlights = listOf(
                "Employer petition filed with USCIS before embassy interview.",
                "Degree/credential equivalency or verified work experience for the role.",
                "Annual caps and lotteries apply to categories such as H-1B."
            ),
            officialUrl = "https://travel.state.gov/content/travel/en/us-visas/employment.html"
        ),
        CountryGuide(
            shortName = "Canada",
            fullName = "Canada",
            pathway = "Express Entry / Provincial Nominee Program (PNP) / Work Permit",
            highlights = listOf(
                "Language test results (IELTS/CELPIP/TEF) and Educational Credential Assessment (ECA).",
                "Employer-specific permits typically require a Labour Market Impact Assessment (LMIA).",
                "Proof of settlement funds and clean police clearance."
            ),
            officialUrl = "https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html"
        ),
        CountryGuide(
            shortName = "Australia",
            fullName = "Australia",
            pathway = "Skills in Demand (Subclass 482) / Skilled Independent (189/190)",
            highlights = listOf(
                "Role must be on an eligible skilled occupation list.",
                "Relevant skills assessment, English test, and employer nomination where applicable.",
                "Mandatory health checks and character clearances."
            ),
            officialUrl = "https://immi.homeaffairs.gov.au/visas/working-in-australia"
        ),
        CountryGuide(
            shortName = "Germany",
            fullName = "Germany",
            pathway = "EU Blue Card / Skilled Worker Visa / Opportunity Card",
            highlights = listOf(
                "Recognized academic degree or vocational qualification comparable to German standards.",
                "Formal employment contract meeting salary criteria (or points for Opportunity Card).",
                "Proof of health insurance and basic German language skills for many regulated roles."
            ),
            officialUrl = "https://www.make-it-in-germany.com/en/visa-residence"
        ),
        CountryGuide(
            shortName = "UAE",
            fullName = "United Arab Emirates",
            pathway = "Employer Residence Work Visa / Green Visa",
            highlights = listOf(
                "Employer initiates entry permit, work permit, and Emirates ID registration.",
                "Medical fitness screening and attested educational certificates are standard.",
                "Signed MOHRE or free-zone employment contract required."
            ),
            officialUrl = "https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas"
        ),
        CountryGuide(
            shortName = "Saudi Arabia",
            fullName = "Saudi Arabia",
            pathway = "Employer-Sponsored Work Visa / Iqama",
            highlights = listOf(
                "Licensed Saudi employer sponsors your work visa via official platforms.",
                "Attested qualifications, medical clearance, and police report required.",
                "Residence permit (Iqama) is issued after arrival."
            ),
            officialUrl = "https://visa.mofa.gov.sa/"
        ),
        CountryGuide(
            shortName = "Ireland",
            fullName = "Ireland",
            pathway = "Critical Skills / General Employment Permit",
            highlights = listOf(
                "Job offer from an eligible Irish-registered employer meeting permit salary rules.",
                "Employment permit approved before applying for an entry visa (if required).",
                "Professional registration required for regulated healthcare and teaching roles."
            ),
            officialUrl = "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/"
        )
    )

    val REQUIRED_DOCUMENTS = listOf(
        "Valid passport (typically 6+ months validity beyond planned travel date)",
        "Formal signed job offer and employer sponsorship/permit documents",
        "Updated CV / resume matching your verified work history",
        "Academic degrees, diplomas, transcripts, and professional licenses",
        "Language proficiency test results (e.g., IELTS, OET, CELPIP, Goethe) if required",
        "Police clearance certificate from countries of recent residence",
        "Medical fitness / tuberculosis screening results (where required)",
        "Passport-sized photographs and completed official visa application forms"
    )

    val RELOCATION_TIPS = listOf(
        "Housing & Local Address" to "Research temporary accommodation near your workplace before signing long-term leases.",
        "Banking & Tax Setup" to "Bring your employment letter and ID to open a local bank account and register for tax/national insurance.",
        "Health Insurance" to "Confirm employer-provided coverage or enroll in mandatory destination health insurance immediately.",
        "Pre-Departure Checklist" to "Carry printed and digital copies of contracts, attested certificates, and emergency contacts."
    )

    val JOURNEY_STEPS = listOf(
        "Discover an international job matching your skills.",
        "Submit your application once your profile and access are active.",
        "The employer reviews your qualifications and experience.",
        "Attend a scheduled interview with the hiring team.",
        "Receive a formal employment offer if selected.",
        "Complete the appropriate immigration and visa process with authorized professionals.",
        "Receive approved visa and travel documentation from government authorities.",
        "Arrange travel and pre-departure orientation."
    )

    val DEFAULT_VISA_SERVICES = listOf(
        VisaServiceItem(
            id = "recruitment-assistance",
            title = "Recruitment Assistance",
            summary = "Profile review, employer shortlisting coordination, and interview scheduling support across approved hiring corridors.",
            provider = "TimeStamp Employers Recruitment Desk",
            feeDisclosure = "Covered under platform registration review; no placement fee guaranteed.",
            refundPolicy = "Service fee is non-refundable once profile verification begins, except for duplicate verified charges."
        ),
        VisaServiceItem(
            id = "visa-guidance",
            title = "Visa Application Guidance",
            summary = "Structured checklists and referral coordination with licensed immigration practitioners in destination countries.",
            provider = "Authorized Destination-Country Legal Partners",
            feeDisclosure = "Quoted separately in advance by the licensed partner before engagement. Government embassy fees are paid directly to authorities.",
            refundPolicy = "Independent partner terms apply; government visa fees are non-refundable regardless of outcome."
        ),
        VisaServiceItem(
            id = "work-permit-guidance",
            title = "Work Permit Guidance",
            summary = "Documentation overview for Certificate of Sponsorship (UK), LMIA (Canada), Opportunity Card (Germany), and regional permits.",
            provider = "Authorized Immigration Representatives",
            feeDisclosure = "Optional paid consultation disclosed in writing before booking.",
            refundPolicy = "Full refund if cancelled 48 hours before a scheduled consultation."
        ),
        VisaServiceItem(
            id = "document-preparation",
            title = "Document Preparation",
            summary = "CV formatting to international standards, credential attestation guidance, and language test booking checklists.",
            provider = "TimeStamp Employers Support Team",
            feeDisclosure = "Standard formatting checklist included; optional notarization fees paid directly to third parties.",
            refundPolicy = "Unused optional review credits refunded within 14 days."
        ),
        VisaServiceItem(
            id = "interview-preparation",
            title = "Interview Preparation",
            summary = "Sector-specific mock questions, workplace etiquette coaching, and remote video-call readiness tips.",
            provider = "TimeStamp Employers Career Coaches",
            feeDisclosure = "Self-paced guides included for registered candidates.",
            refundPolicy = "N/A for included candidate resources."
        ),
        VisaServiceItem(
            id = "relocation-predeparture",
            title = "Travel, Relocation & Pre-Departure",
            summary = "Housing research pointers, banking setup guidance, airport transit checklists, and local cultural orientation.",
            provider = "TimeStamp Employers Pre-Departure Desk",
            feeDisclosure = "Orientation guide provided after confirmed employment offer and approved visa.",
            refundPolicy = "Third-party flight or housing bookings follow provider refund rules."
        )
    )

    val VISA_FAQS = listOf(
        "Can TimeStamp Employers guarantee my visa approval?" to
            "No. Visa approvals and immigration decisions are determined strictly by the relevant government immigration authorities. TimeStamp Employers provides job discovery and guidance only.",
        "Does every job listing include visa sponsorship?" to
            "No. Only roles labeled \"Confirmed sponsorship\" or \"Sponsorship available subject to eligibility\" mention sponsorship support. Always verify sponsorship directly with the employer.",
        "How long does a work visa application take?" to
            "Processing times vary by country, visa category, security checks, and season — ranging from a few weeks to several months. Check the destination government website for current estimates.",
        "Do I need to pay government visa fees separately?" to
            "Yes. Official embassy/immigration fees, medical exams, biometrics, and document attestation fees are paid directly to the authorized authorities or clinics unless your employer covers them."
    )

    val OFFICIAL_SCHOLARSHIP_PORTALS = listOf(
        ScholarshipRecord(
            id = "portal-chevening",
            title = "Chevening Scholarships (UK Government)",
            provider = "Foreign, Commonwealth & Development Office (UK)",
            country = "United Kingdom",
            qualificationLevel = "Master's Degree",
            coverage = "Check official portal for current tuition, stipend, and travel coverage.",
            eligibility = "Citizens of Chevening-eligible countries with an undergraduate degree and work experience.",
            deadline = "Check official annual cycle",
            officialUrl = "https://www.chevening.org/scholarships/",
            sourceName = "Official Government Portal",
            fundingType = "Fully Funded",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-commonwealth",
            title = "Commonwealth Scholarships",
            provider = "Commonwealth Scholarship Commission (UK)",
            country = "United Kingdom",
            qualificationLevel = "Master's Degree / PhD",
            coverage = "Fully funded postgraduate options for eligible Commonwealth citizens; verify current cycle online.",
            eligibility = "Citizens of Commonwealth countries including Kenya, Nigeria, Ghana, Uganda, Tanzania, Rwanda, and South Africa.",
            deadline = "Check official annual cycle",
            officialUrl = "https://cscuk.fcdo.gov.uk/scholarships/",
            sourceName = "Official Government Portal",
            fundingType = "Fully Funded",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-gates-cambridge",
            title = "Gates Cambridge Scholarships",
            provider = "University of Cambridge / Gates Cambridge Trust",
            country = "United Kingdom",
            qualificationLevel = "Master's Degree / PhD",
            coverage = "Full cost of studying at Cambridge (verify exact stipend and allowance details online).",
            eligibility = "Citizens of countries outside the UK applying for full-time postgraduate study at Cambridge.",
            deadline = "Check official annual cycle",
            officialUrl = "https://www.gatescambridge.org/",
            sourceName = "Official University Trust",
            fundingType = "Fully Funded",
            scholarshipType = "University",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-daad",
            title = "DAAD International Scholarships",
            provider = "German Academic Exchange Service (DAAD)",
            country = "Germany",
            qualificationLevel = "Bachelor's / Master's / PhD / Research",
            coverage = "Program-dependent stipends and tuition support for international students and researchers.",
            eligibility = "Search the official DAAD database by country of origin and academic level.",
            deadline = "Varies by programme",
            officialUrl = "https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/",
            sourceName = "Official Academic Database",
            fundingType = "Varies by Programme",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-erasmus",
            title = "Erasmus Mundus Joint Masters Catalogue",
            provider = "European Union (EACEA)",
            country = "Europe (Multi-country)",
            qualificationLevel = "Master's Degree",
            coverage = "EU-funded scholarships available across selected joint master programmes.",
            eligibility = "Open worldwide; check each joint programme consortium website for requirements.",
            deadline = "Varies by programme",
            officialUrl = "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en",
            sourceName = "Official EU Portal",
            fundingType = "Fully Funded",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-fulbright",
            title = "Fulbright Foreign Student Program",
            provider = "U.S. Department of State",
            country = "United States",
            qualificationLevel = "Master's Degree / PhD / Research",
            coverage = "Varies by participating country commission or U.S. Embassy.",
            eligibility = "International graduate students, young professionals, and artists.",
            deadline = "Country-specific deadlines",
            officialUrl = "https://foreign.fulbrightonline.org/",
            sourceName = "Official Government Portal",
            fundingType = "Varies by Programme",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-australia-awards",
            title = "Australia Awards Scholarships",
            provider = "Australian Government (DFAT)",
            country = "Australia",
            qualificationLevel = "Undergraduate / Master's / Research",
            coverage = "Long-term development awards for eligible partner countries; verify details directly.",
            eligibility = "Applicants from eligible African and Indo-Pacific partner countries.",
            deadline = "Check official country profile",
            officialUrl = "https://www.dfat.gov.au/people-to-people/australia-awards/australia-awards-scholarships",
            sourceName = "Official Government Portal",
            fundingType = "Fully Funded",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-mastercard-foundation",
            title = "Mastercard Foundation Scholars Program",
            provider = "Mastercard Foundation Partner Universities",
            country = "Global / Africa / Canada / UK / US",
            qualificationLevel = "Undergraduate / Master's Degree",
            coverage = "Comprehensive scholarships delivered directly through partner universities.",
            eligibility = "Academically talented young people, particularly from Africa.",
            deadline = "Varies by partner university",
            officialUrl = "https://mastercardfdn.org/all/scholars/",
            sourceName = "Official Foundation Portal",
            fundingType = "Fully Funded",
            scholarshipType = "Foundation / International",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-ireland-goi",
            title = "Government of Ireland International Education Scholarships",
            provider = "Higher Education Authority (Ireland)",
            country = "Ireland",
            qualificationLevel = "Bachelor's / Master's / PhD",
            coverage = "Check official HEA call for current stipend and tuition waiver rules.",
            eligibility = "Non-EU/EEA applicants holding an offer from an eligible Irish institution.",
            deadline = "Check official annual call",
            officialUrl = "https://hea.ie/policy/internationalisation/goi-ies/",
            sourceName = "Official Government Portal",
            fundingType = "Partially Funded",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-nl-scholarship",
            title = "NL Scholarship (Study in NL)",
            provider = "Dutch Ministry of Education & Research Universities",
            country = "Netherlands",
            qualificationLevel = "Bachelor's / Master's Degree",
            coverage = "Verify current grant amount and participating Dutch universities on Study in NL.",
            eligibility = "Non-EEA international students applying for full-time study in the Netherlands.",
            deadline = "Varies by Dutch institution",
            officialUrl = "https://www.studyinnl.org/finances/nl-scholarship",
            sourceName = "Official Government Portal",
            fundingType = "Partially Funded",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-vanier-canada",
            title = "Vanier Canada Graduate Scholarships",
            provider = "Government of Canada",
            country = "Canada",
            qualificationLevel = "PhD / Doctorate",
            coverage = "Check official portal for active doctoral funding details and nomination cycles.",
            eligibility = "Doctoral students nominated by an eligible Canadian institution.",
            deadline = "Institution nomination deadlines",
            officialUrl = "https://vanier.gc.ca/",
            sourceName = "Official Government Portal",
            fundingType = "Fully Funded",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-mext-japan",
            title = "MEXT Japanese Government Scholarships",
            provider = "Ministry of Education, Culture, Sports, Science and Technology (Japan)",
            country = "Japan",
            qualificationLevel = "Undergraduate / Master's / PhD / Research",
            coverage = "Check your local Japanese Embassy or Study in Japan portal for current coverage.",
            eligibility = "International applicants meeting age, nationality, and academic criteria.",
            deadline = "Embassy / University-specific",
            officialUrl = "https://www.studyinjapan.go.jp/en/planning/scholarships/mext-scholarships/",
            sourceName = "Official Government Portal",
            fundingType = "Fully Funded",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-si-sweden",
            title = "Swedish Institute Scholarships for Global Professionals",
            provider = "Swedish Institute (Government of Sweden)",
            country = "Sweden",
            qualificationLevel = "Master's Degree",
            coverage = "Verify current tuition, living allowance, and travel grant terms on SI portal.",
            eligibility = "Citizens of eligible countries with leadership and work experience.",
            deadline = "Check official annual cycle",
            officialUrl = "https://si.se/en/apply/scholarships/",
            sourceName = "Official Government Portal",
            fundingType = "Fully Funded",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-stipendium-hungaricum",
            title = "Stipendium Hungaricum Scholarship Programme",
            provider = "Government of Hungary / Tempus Public Foundation",
            country = "Hungary",
            qualificationLevel = "Undergraduate / Master's / PhD",
            coverage = "Check official partner country agreements for tuition, stipend, and housing terms.",
            eligibility = "Citizens of participating partner countries nominated by sending authorities.",
            deadline = "Check official annual call",
            officialUrl = "https://stipendiumhungaricum.hu/",
            sourceName = "Official Government Portal",
            fundingType = "Fully Funded",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        ),
        ScholarshipRecord(
            id = "portal-swiss-gov-excellence",
            title = "Swiss Government Excellence Scholarships",
            provider = "Federal Commission for Scholarships for Foreign Students (FCS)",
            country = "Switzerland",
            qualificationLevel = "PhD / Research / Postgraduate",
            coverage = "Check official country sheet for current monthly grant and fee conditions.",
            eligibility = "International postgraduate researchers and artists with a Swiss academic supervisor.",
            deadline = "Country-specific deadlines",
            officialUrl = "https://www.sbfi.admin.ch/en/swiss-government-excellence-scholarships",
            sourceName = "Official Government Portal",
            fundingType = "Fully Funded",
            scholarshipType = "Government",
            lastVerifiedAt = "2026-12-24"
        )
    )

    fun formatApplicationStatus(status: String): String = when (status) {
        "submitted" -> "Submitted"
        "under_review" -> "Under review"
        "shortlisted" -> "Shortlisted"
        "interview_scheduled" -> "Interview scheduled"
        "offer_extended" -> "Offer extended"
        "rejected" -> "Not selected"
        else -> status.replace("_", " ").replaceFirstChar { it.uppercase() }
    }

    fun getFirstName(fullName: String?, fallback: String = "there"): String {
        if (fullName.isNullOrBlank()) return fallback
        return fullName.trim().split(Regex("\\s+")).firstOrNull()?.takeIf { it.isNotEmpty() } ?: fallback
    }
}
