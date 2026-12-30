package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val TerralinkLightColorScheme = lightColorScheme(
    primary = TerralinkBrand,
    onPrimary = Color.White,
    primaryContainer = TerralinkLavender,
    onPrimaryContainer = TerralinkInk,
    secondary = TerralinkInk,
    onSecondary = Color.White,
    secondaryContainer = TerralinkBlush,
    onSecondaryContainer = TerralinkInk,
    tertiary = TerralinkPeriwinkleText,
    onTertiary = Color.White,
    tertiaryContainer = TerralinkPeriwinkle,
    onTertiaryContainer = TerralinkPeriwinkleText,
    background = TerralinkCanvas,
    onBackground = TerralinkInk,
    surface = TerralinkSurface,
    onSurface = TerralinkInk,
    surfaceVariant = TerralinkBlush,
    onSurfaceVariant = TerralinkMuted,
    surfaceContainerLowest = Color.White,
    surfaceContainerLow = TerralinkBlushSoft,
    surfaceContainer = TerralinkCanvas,
    surfaceContainerHigh = TerralinkBlush,
    surfaceContainerHighest = TerralinkStone,
    outline = TerralinkBrandSoft,
    outlineVariant = TerralinkDivider,
    error = TerralinkError,
    onError = Color.White,
    errorContainer = TerralinkErrorBg,
    onErrorContainer = TerralinkError
)

@Composable
fun TerralinkTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = TerralinkLightColorScheme,
        typography = TerralinkTypography,
        shapes = TerralinkShapes,
        content = content
    )
}
