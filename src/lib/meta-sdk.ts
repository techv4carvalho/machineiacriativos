export const META_APP_ID = process.env.NEXT_PUBLIC_META_APP_ID;
export const META_API_VERSION = 'v19.0';
export const REDIRECT_URI = typeof window !== 'undefined' ? `${window.location.origin}/admin/meta-ads/callback` : '';

export const SCOPES = [
  'ads_read',
  'ads_management',
  'business_management' 
];

/**
 * Initiates the Facebook OAuth flow
 */
export const initiateMetaLogin = () => {
    if (!META_APP_ID) {
        console.error("Meta App ID not configured");
        alert("Meta App ID não configurado no ambiente.");
        return;
    }

    const params = new URLSearchParams({
        client_id: META_APP_ID,
        redirect_uri: REDIRECT_URI,
        state: 'meta_connect_' + Date.now(),
        scope: SCOPES.join(','),
        response_type: 'code'
    });

    const url = `https://www.facebook.com/${META_API_VERSION}/dialog/oauth?${params.toString()}`;
    
    // Open popup
    const width = 600;
    const height = 700;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    
    window.open(url, 'Meta Login', `width=${width},height=${height},top=${top},left=${left}`);
};
