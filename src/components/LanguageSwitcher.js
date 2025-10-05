import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Button,
  Text,
  HStack,
} from '@chakra-ui/react';
import { ChevronDownIcon } from '@chakra-ui/icons';

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  const languages = [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'bem', name: 'Bemba', native: 'Chibemba' },
    { code: 'nya', name: 'Nyanja', native: 'Chinyanja' },
    { code: 'ton', name: 'Tonga', native: 'Chitonga' },
  ];

  const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

  const changeLanguage = (langCode) => {
    i18n.changeLanguage(langCode);
    localStorage.setItem('preferredLanguage', langCode);
  };

  return (
    <Menu>
      <MenuButton
        as={Button}
        variant="outline"
        size="sm"
        rightIcon={<ChevronDownIcon />}
      >
        <HStack spacing={2}>
          <Text>🌐</Text>
          <Text fontWeight="medium">{currentLanguage.native}</Text>
        </HStack>
      </MenuButton>
      <MenuList border="2px solid black">
        {languages.map((lang) => (
          <MenuItem
            key={lang.code}
            onClick={() => changeLanguage(lang.code)}
            bg={i18n.language === lang.code ? 'gray.100' : 'white'}
            fontWeight={i18n.language === lang.code ? 'bold' : 'normal'}
            _hover={{ bg: 'gray.50' }}
          >
            <HStack justify="space-between" width="full">
              <Text>{lang.native}</Text>
              <Text fontSize="sm" color="gray.600">{lang.name}</Text>
            </HStack>
          </MenuItem>
        ))}
      </MenuList>
    </Menu>
  );
};

export default LanguageSwitcher;
