import { useState, useEffect } from 'react';
import { doctorService } from '../../services/doctorService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, Activity } from 'lucide-react';
import api from '../../services/api';

export default function DoctorLabResults() {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadResults();
    }, []);

    const loadResults = async () => {
        try {
            const res = await doctorService.getLabResults();
            // Lab results come from getLabResults which filters completed lab orders
            setResults(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const downloadReport = async (recordId, filename) => {
        try {
            const response = await api.get(`/ipfs/download/${recordId}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${filename}.pdf`);
            document.body.appendChild(link);
            link.click();
        } catch (e) {
            console.error("Download failed", e);
            alert("Download failed. Make sure you have the correct Decryption key via IPFS.");
        }
    };

    if (loading) return <div>Loading lab results...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Lab Results</h1>
                    <p className="text-slate-500">View and download completed lab reports for your patients.</p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                {results.length === 0 ? (
                    <Card className="col-span-full p-12 text-center text-slate-500">
                        No completed lab results available.
                    </Card>
                ) : (
                    results.map(order => (
                        <Card key={order._id} className="overflow-hidden border-t-4 border-t-purple-500">
                            <div className="flex items-center p-4 sm:p-6 gap-4">
                                <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                                    <Activity className="h-6 w-6 text-purple-600" />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <h3 className="text-lg font-semibold truncate">{order.testName}</h3>
                                    </div>

                                    <div className="flex flex-col sm:flex-row sm:items-center text-sm text-slate-500 gap-x-4 gap-y-1">
                                        <span className="font-mono text-xs">Patient: {order.patientDHID}</span>
                                        <span className="hidden sm:inline">•</span>
                                        <span>Completed: {new Date(order.updatedAt).toLocaleDateString()}</span>
                                    </div>

                                    <div className="mt-2 text-xs text-slate-500">
                                        Processed by: {order.labId?.labName || 'Laboratory'}
                                    </div>
                                </div>

                                <div className="shrink-0 ml-4">
                                    <Button variant="outline" size="sm" onClick={() => downloadReport(order.reportRecordId, order.testName)} className="text-purple-700 border-purple-200 hover:bg-purple-50">
                                        <Download className="w-4 h-4 mr-2" />
                                        View Report
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
