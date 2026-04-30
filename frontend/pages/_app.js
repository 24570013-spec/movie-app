import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/globals.css';
import Layout from '../components/Layout';

export default function App({ Component, pageProps }) {
  const { settings, ...restPageProps } = pageProps;
  return (
    <Layout settings={settings}>
      <Component {...restPageProps} />
    </Layout>
  );
}
