import { extendTheme } from '@chakra-ui/react';

// Clean black and white theme
const colors = {
  brand: {
    50: '#f7f7f7',
    100: '#e3e3e3',
    200: '#c8c8c8',
    300: '#a4a4a4',
    400: '#818181',
    500: '#666666',
    600: '#515151',
    700: '#434343',
    800: '#383838',
    900: '#1a1a1a',
  },
};

const fonts = {
  heading: `'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`,
  body: `'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`,
};

const components = {
  Button: {
    baseStyle: {
      fontWeight: '600',
      borderRadius: 'lg',
    },
    variants: {
      solid: {
        bg: 'black',
        color: 'white',
        _hover: {
          bg: 'gray.800',
          transform: 'translateY(-2px)',
          boxShadow: 'lg',
        },
        _active: {
          transform: 'translateY(0)',
          bg: 'gray.900',
        },
        transition: 'all 0.2s ease',
      },
      outline: {
        borderColor: 'black',
        color: 'black',
        borderWidth: '2px',
        _hover: {
          bg: 'black',
          color: 'white',
          transform: 'translateY(-2px)',
          boxShadow: 'lg',
        },
        transition: 'all 0.2s ease',
      },
      ghost: {
        color: 'black',
        _hover: {
          bg: 'gray.100',
        },
      },
    },
  },
  Card: {
    baseStyle: {
      container: {
        borderRadius: 'xl',
        overflow: 'hidden',
        transition: 'all 0.2s ease',
        border: '1px solid',
        borderColor: 'gray.200',
      },
    },
    variants: {
      elevated: {
        container: {
          bg: 'white',
          boxShadow: 'md',
          _hover: {
            boxShadow: 'lg',
          },
        },
      },
      outline: {
        container: {
          bg: 'white',
          borderWidth: '2px',
          borderColor: 'black',
        },
      },
    },
  },
  Input: {
    variants: {
      outline: {
        field: {
          borderColor: 'gray.300',
          borderWidth: '2px',
          _hover: {
            borderColor: 'gray.400',
          },
          _focus: {
            borderColor: 'black',
            boxShadow: '0 0 0 1px black',
          },
        },
      },
    },
    defaultProps: {
      variant: 'outline',
    },
  },
};

const styles = {
  global: {
    body: {
      bg: 'white',
      color: 'black',
    },
    '*::placeholder': {
      color: 'gray.400',
    },
  },
};

const config = {
  initialColorMode: 'light',
  useSystemColorMode: false,
};

const shadows = {
  outline: '0 0 0 3px rgba(0, 0, 0, 0.1)',
};

const theme = extendTheme({
  colors,
  fonts,
  components,
  styles,
  config,
  shadows,
});

export default theme;
