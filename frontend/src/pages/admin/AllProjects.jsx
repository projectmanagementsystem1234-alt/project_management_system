import React from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminResourcePage from './AdminResourcePage.jsx';

export default function AllProjects() {
  const [searchParams] = useSearchParams();
  const openCreateOnLoad = searchParams.get('new') === '1';
  return <AdminResourcePage title="All Projects" resource="projects" editable openCreateOnLoad={openCreateOnLoad} description="View and manage every project across the company."/>;
}
