import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Modal from '../../components/Modal';

describe('Modal Component', () => {
    const renderModal = (props = {}) =>
        render(
            <Modal isOpen onClose={jest.fn()} {...props}>
                <p>Modal content</p>
            </Modal>,
        );

    test('renders nothing when closed', () => {
        const { container } = render(
            <Modal isOpen={false} onClose={jest.fn()}>
                <p>Modal content</p>
            </Modal>,
        );

        expect(container).toBeEmptyDOMElement();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    test('renders its children in a dialog when open', () => {
        renderModal();

        const dialog = screen.getByRole('dialog');
        expect(dialog).toHaveAttribute('aria-modal', 'true');
        expect(screen.getByText('Modal content')).toBeInTheDocument();
    });

    test('locks body scrolling while open and restores it on unmount', () => {
        const { unmount } = renderModal();

        expect(document.body.style.overflow).toBe('hidden');

        unmount();

        expect(document.body.style.overflow).toBe('');
    });

    test('calls onClose when the close button is clicked', () => {
        const onClose = jest.fn();
        renderModal({ onClose });

        fireEvent.click(screen.getByRole('button', { name: 'Close' }));

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    test('calls onClose when the overlay is clicked', () => {
        const onClose = jest.fn();
        const { container } = renderModal({ onClose });

        fireEvent.click(container.querySelector('.modal-overlay'));

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    test('does not call onClose when the content is clicked', () => {
        const onClose = jest.fn();
        const { container } = renderModal({ onClose });

        fireEvent.click(container.querySelector('.modal-content'));

        expect(onClose).not.toHaveBeenCalled();
    });

    test('calls onClose when Escape is pressed', () => {
        const onClose = jest.fn();
        renderModal({ onClose });

        fireEvent.keyDown(document, { key: 'Escape' });

        expect(onClose).toHaveBeenCalledTimes(1);
    });
});
