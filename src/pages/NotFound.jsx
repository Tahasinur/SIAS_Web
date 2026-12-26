import React from 'react';
import { Button, Page } from '../components/ui';

function NotFound() {
  return (
    <Page title="Page not found" intro="This page doesn't exist or has moved. Use the menu or search to find what you need.">
      <Button to="/">Back to home</Button>
    </Page>
  );
}

export default NotFound;
