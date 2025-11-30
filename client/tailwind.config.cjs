module.exports = {
    content: ['./index.html', './src/**/*.{js,jsx}'],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#6366f1',
                    dark: '#4f46e5',
                },
                secondary: '#8b5cf6',
                danger: '#ef4444',
                success: '#10b981',
                surface: {
                    DEFAULT: '#1e293b',
                    light: '#334155',
                },
                bg: '#0f172a',
            },
        },
    },
    plugins: [],
};
