package com.example.data.util

import com.example.data.model.PaymentCountryConfig
import java.text.NumberFormat
import java.util.Locale
import kotlin.math.pow
import kotlin.math.roundToLong

object ExchangeRates {
    val PAYMENT_COUNTRIES = listOf(
        // Africa
        PaymentCountryConfig("Kenya", "\uD83C\uDDF0\uD83C\uDDEA", "+254", "KES", "Africa", listOf("M-Pesa STK Push", "Card (Visa / Mastercard)")),
        PaymentCountryConfig("Uganda", "\uD83C\uDDFA\uD83C\uDDEC", "+256", "UGX", "Africa", listOf("Mobile Money (MTN / Airtel)", "Card (Visa / Mastercard)")),
        PaymentCountryConfig("Tanzania", "\uD83C\uDDF9\uD83C\uDDFF", "+255", "TZS", "Africa", listOf("Mobile Money (M-Pesa / Tigo Pesa)", "Card (Visa / Mastercard)")),
        PaymentCountryConfig("Nigeria", "\uD83C\uDDF3\uD83C\uDDEC", "+234", "NGN", "Africa", listOf("Bank Transfer", "Mobile Money", "Card (Visa / Mastercard)")),
        PaymentCountryConfig("Ghana", "\uD83C\uDDEC\uD83C\uDDED", "+233", "GHS", "Africa", listOf("Mobile Money (MTN / Telecel)", "Card (Visa / Mastercard)")),
        PaymentCountryConfig("South Africa", "\uD83C\uDDFF\uD83C\uDDE6", "+27", "ZAR", "Africa", listOf("Instant Bank / EFT", "Card (Visa / Mastercard)")),
        PaymentCountryConfig("Rwanda", "\uD83C\uDDF7\uD83C\uDDFC", "+250", "RWF", "Africa", listOf("Mobile Money (MTN MoMo)", "Card (Visa / Mastercard)")),
        PaymentCountryConfig("Ethiopia", "\uD83C\uDDEA\uD83C\uDDF9", "+251", "ETB", "Africa", listOf("Card (Visa / Mastercard)", "Mobile Money")),
        PaymentCountryConfig("Zambia", "\uD83C\uDDFF\uD83C\uDDF2", "+260", "ZMW", "Africa", listOf("Mobile Money (Airtel / MTN)", "Card (Visa / Mastercard)")),
        PaymentCountryConfig("Zimbabwe", "\uD83C\uDDFF\uD83C\uDDFC", "+263", "USD", "Africa", listOf("Card (Visa / Mastercard)", "EcoCash (USD)")),
        PaymentCountryConfig("Cameroon", "\uD83C\uDDE8\uD83C\uDDF2", "+237", "XAF", "Africa", listOf("Mobile Money", "Card (Visa / Mastercard)")),
        PaymentCountryConfig("Senegal", "\uD83C\uDDF8\uD83C\uDDF3", "+221", "XOF", "Africa", listOf("Mobile Money (Orange / Wave)", "Card (Visa / Mastercard)")),
        PaymentCountryConfig("Côte d'Ivoire", "\uD83C\uDDE8\uD83C\uDDEE", "+225", "XOF", "Africa", listOf("Mobile Money (Orange / MTN)", "Card (Visa / Mastercard)")),
        PaymentCountryConfig("Egypt", "\uD83C\uDDEA\uD83C\uDDEC", "+20", "EGP", "Africa", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Morocco", "\uD83C\uDDF2\uD83C\uDDE6", "+212", "MAD", "Africa", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Botswana", "\uD83C\uDDE7\uD83C\uDDFC", "+267", "BWP", "Africa", listOf("Card (Visa / Mastercard)")),
        // Europe
        PaymentCountryConfig("United Kingdom", "\uD83C\uDDEC\uD83C\uDDE7", "+44", "GBP", "Europe", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Germany", "\uD83C\uDDE9\uD83C\uDDEA", "+49", "EUR", "Europe", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Ireland", "\uD83C\uDDEE\uD83C\uDDEA", "+353", "EUR", "Europe", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Netherlands", "\uD83C\uDDF3\uD83C\uDDF1", "+31", "EUR", "Europe", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("France", "\uD83C\uDDEB\uD83C\uDDF7", "+33", "EUR", "Europe", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Sweden", "\uD83C\uDDF8\uD83C\uDDEA", "+46", "SEK", "Europe", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Switzerland", "\uD83C\uDDE8\uD83C\uDDED", "+41", "CHF", "Europe", listOf("Card (Visa / Mastercard)")),
        // North America
        PaymentCountryConfig("United States", "\uD83C\uDDFA\uD83C\uDDF8", "+1", "USD", "North America", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Canada", "\uD83C\uDDE8\uD83C\uDDE6", "+1", "CAD", "North America", listOf("Card (Visa / Mastercard)")),
        // Middle East
        PaymentCountryConfig("United Arab Emirates", "\uD83C\uDDE6\uD83C\uDDEA", "+971", "AED", "Middle East", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Saudi Arabia", "\uD83C\uDDF8\uD83C\uDDE6", "+966", "SAR", "Middle East", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Qatar", "\uD83C\uDDF6\uD83C\uDDE6", "+974", "QAR", "Middle East", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Kuwait", "\uD83C\uDDF0\uD83C\uDDFC", "+965", "KWD", "Middle East", listOf("Card (Visa / Mastercard)")),
        // Asia-Pacific
        PaymentCountryConfig("Australia", "\uD83C\uDDE6\uD83C\uDDFA", "+61", "AUD", "Asia-Pacific", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("New Zealand", "\uD83C\uDDF3\uD83C\uDDFF", "+64", "NZD", "Asia-Pacific", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("Singapore", "\uD83C\uDDF8\uD83C\uDDEC", "+65", "SGD", "Asia-Pacific", listOf("Card (Visa / Mastercard)")),
        PaymentCountryConfig("India", "\uD83C\uDDEE\uD83C\uDDF3", "+91", "INR", "Asia-Pacific", listOf("Card (Visa / Mastercard)"))
    )

    val DEFAULT_FALLBACK_RATES = mapOf(
        "USD" to 1.0,
        "KES" to 129.5,
        "UGX" to 3680.0,
        "TZS" to 2620.0,
        "NGN" to 1580.0,
        "GHS" to 15.2,
        "ZAR" to 18.2,
        "ETB" to 125.0,
        "RWF" to 1380.0,
        "ZMW" to 27.5,
        "XAF" to 605.0,
        "XOF" to 605.0,
        "EGP" to 49.5,
        "MAD" to 10.0,
        "BWP" to 13.7,
        "GBP" to 0.79,
        "EUR" to 0.92,
        "CAD" to 1.39,
        "AUD" to 1.53,
        "NZD" to 1.68,
        "AED" to 3.6725,
        "SAR" to 3.75,
        "QAR" to 3.64,
        "KWD" to 0.307,
        "CHF" to 0.88,
        "SEK" to 10.6,
        "SGD" to 1.34,
        "INR" to 84.5,
        "JPY" to 153.0
    )

    private val ZERO_DECIMAL_CURRENCIES = setOf("UGX", "TZS", "RWF", "JPY", "XAF", "XOF")
    private val THREE_DECIMAL_CURRENCIES = setOf("KWD", "BHD", "OMR")

    fun getCurrencyDecimals(currency: String): Int {
        val code = currency.uppercase(Locale.ROOT)
        return when {
            code in ZERO_DECIMAL_CURRENCIES -> 0
            code in THREE_DECIMAL_CURRENCIES -> 3
            else -> 2
        }
    }

    fun convertUsdAmount(usdAmount: Double, currency: String, rate: Double? = null): Double {
        val code = currency.uppercase(Locale.ROOT)
        val safeRate = if (rate != null && rate.isFinite() && rate > 0.0) {
            rate
        } else {
            DEFAULT_FALLBACK_RATES[code] ?: 1.0
        }
        val decimals = getCurrencyDecimals(code)
        val factor = 10.0.pow(decimals)
        return ((usdAmount * safeRate) * factor).roundToLong() / factor
    }

    fun formatAmountWithCode(amount: Double, currency: String): String {
        val code = currency.uppercase(Locale.ROOT)
        val decimals = getCurrencyDecimals(code)
        val nf = NumberFormat.getNumberInstance(Locale.US).apply {
            minimumFractionDigits = decimals
            maximumFractionDigits = decimals
        }
        return "$code ${nf.format(amount)}"
    }

    fun getPaymentCountryConfig(countryName: String): PaymentCountryConfig {
        val normalized = countryName.trim().lowercase(Locale.ROOT)
        val alias = if (normalized == "uae") "united arab emirates" else normalized
        return PAYMENT_COUNTRIES.find { it.name.lowercase(Locale.ROOT) == alias }
            ?: PAYMENT_COUNTRIES.first()
    }

    fun isValidKenyanPhone(phone: String): Pair<Boolean, String> {
        val digits = phone.replace(Regex("[^0-9]"), "")
        return when {
            Regex("^254[71]\\d{8}$").matches(digits) -> true to digits
            Regex("^0[71]\\d{8}$").matches(digits) -> true to "254${digits.substring(1)}"
            Regex("^[71]\\d{8}$").matches(digits) -> true to "254$digits"
            else -> false to digits
        }
    }
}
