export type ColorPalette = {
    background: string;
    surface: string;
    primary: string;
    secondary: string;
    primaryText: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    warning: string;
    error: string;
    white: string;
};

export const lightColors: ColorPalette = {
    background: '#FFFFFF',
    surface: '#F6F7F9',
    primary: '#E60023',
    secondary: '#036330',
    primaryText: '#E60023',
    text: '#1B1B1B',
    textSecondary: '#5C5F66',
    border: '#E6E8EB',
    success: '#2E7D32',
    warning: '#ED6C02',
    error: '#D32F2F',
    white: '#FFFF'
};

export const darkColors: ColorPalette = {
    background: '#0E1116',
    surface: '#161B22',
    primary: '#E60023',
    secondary: '#036330',
    primaryText: '#0E1116',
    text: '#E6EDF3',
    textSecondary: '#9BA3AF',
    border: '#2D333B',
    success: '#81C784',
    warning: '#FFB74D',
    error: '#EF9A9A',
    white: '#FFFF'
};

export type Theme = {
    isDark: boolean;
    colors: ColorPalette;
};


