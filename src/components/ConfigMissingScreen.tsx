import { AlertTriangle } from 'lucide-react';

interface ConfigMissingScreenProps {
  missingKeys: string[];
  onTryDemo: () => void;
}

export function ConfigMissingScreen({ missingKeys, onTryDemo }: ConfigMissingScreenProps) {
  return (
    <div className="min-h-screen bg-[#F6F8FA] flex flex-col justify-between p-6">
      <main className="max-w-2xl w-full mx-auto my-auto bg-white border border-[#E2E6EC] rounded-xl p-8">
        <div className="flex items-start gap-3 mb-5">
          <AlertTriangle className="w-6 h-6 text-[#B4690E] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h1 className="text-2xl font-semibold text-[#111D2C] tracking-tight">
              Firebase configuration required
            </h1>
            <p className="text-sm text-[#4B5B6E] mt-1 leading-relaxed">
              PowerReady Ethiopia connects directly to your own Firebase project (Spark no-cost plan)
              using Email/Password Authentication and Cloud Firestore. No API keys or service accounts
              are fabricated or bundled.
            </p>
          </div>
        </div>

        <div className="border-t border-[#E6EAF0] pt-5 mb-5">
          <h2 className="text-sm font-semibold text-[#111D2C] mb-2">
            Missing Vite environment variables
          </h2>
          <ul className="space-y-1.5 text-sm font-mono text-[#B42318]">
            {missingKeys.map((key) => (
              <li key={key}>{key}</li>
            ))}
          </ul>
        </div>

        <div className="border-t border-[#E6EAF0] pt-5 mb-6 space-y-2 text-sm text-[#334155]">
          <p className="font-semibold text-[#111D2C]">Setup checklist</p>
          <ol className="list-decimal list-inside space-y-1.5 leading-relaxed">
            <li>Create a Firebase project and stay on the Spark (no-cost) plan.</li>
            <li>Register a Web App and copy its public Firebase config into <code className="font-mono text-xs bg-[#F1F4F8] px-1.5 py-0.5 rounded">.env.local</code>.</li>
            <li>In Authentication → Sign-in method, enable <strong>Email/Password only</strong>.</li>
            <li>Create a Cloud Firestore database in production mode and deploy <code className="font-mono text-xs bg-[#F1F4F8] px-1.5 py-0.5 rounded">firestore.rules</code>.</li>
            <li>Restart the dev server or redeploy after saving environment variables.</li>
          </ol>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onTryDemo}
            className="px-5 py-2.5 text-sm font-medium bg-[#0F6A5B] text-white rounded-lg hover:bg-[#0B5347] transition-colors"
          >
            Try Demo Workspace
          </button>
          <span className="text-xs text-[#5C6B7D]">
            Explores fictional sample data locally without connecting to Firebase.
          </span>
        </div>
      </main>

      <footer className="text-center text-xs text-[#5C6B7D] py-4">
        PowerReady Ethiopia · Developed by Nahom Debebe
      </footer>
    </div>
  );
}
